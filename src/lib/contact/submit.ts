import { after, NextResponse } from "next/server";
import { db } from "@/db";
import { contactSubmissions } from "@/db/schema/events";
import { sendAdminNotificationEmail, sendContactConfirmationEmail } from "@/lib/email/send";
import { buildEmailUrl } from "@/lib/email/url";
import {
	checkRateLimit,
	getClientIp,
	RATE_LIMIT_PRESETS,
	rateLimitResponse,
} from "@/lib/rate-limit";
import { isHoneypotTriggered, verifyRecaptchaToken } from "@/lib/recaptcha";
import { verifySameOrigin } from "@/lib/security/csrf";
import {
	type ContactSubmissionInput,
	contactSubmissionSchema,
	ENQUIRY_TYPE_LABELS,
} from "@/lib/validators/contact";

export interface ContactRouteDeps {
	checkRateLimitFn?: typeof checkRateLimit;
	verifySameOriginFn?: typeof verifySameOrigin;
	verifyRecaptchaFn?: (
		token: string | null | undefined,
		remoteIp: string,
	) => Promise<{ ok: boolean }>;
	insertSubmission?: (input: ContactSubmissionInput) => Promise<{ id: string }>;
	dispatchEmails?: (params: {
		input: ContactSubmissionInput;
		referenceCode: string;
		submittedAtLabel: string;
	}) => Promise<void>;
	scheduleBackground?: (task: () => Promise<void>) => void;
}

const SUBMITTED_AT_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "medium",
	timeStyle: "short",
});

async function defaultInsertSubmission(input: ContactSubmissionInput): Promise<{ id: string }> {
	const [inserted] = await db
		.insert(contactSubmissions)
		.values({
			enquiryType: input.enquiryType,
			name: input.name,
			email: input.email,
			phone: input.phone ?? null,
			organisation: input.organisation ?? null,
			message: input.message,
			consentGiven: input.consentGiven,
		})
		.returning({ id: contactSubmissions.id });

	return { id: inserted?.id ?? crypto.randomUUID() };
}

async function defaultDispatchEmails(params: {
	input: ContactSubmissionInput;
	referenceCode: string;
	submittedAtLabel: string;
}): Promise<void> {
	const { input, referenceCode, submittedAtLabel } = params;
	const enquiryLabel = ENQUIRY_TYPE_LABELS[input.enquiryType];

	await Promise.allSettled([
		sendContactConfirmationEmail(
			{ email: input.email, name: input.name },
			{
				recipientName: input.name,
				enquiryType: enquiryLabel,
				messageExcerpt: input.message.slice(0, 260),
				referenceCode,
			},
		),
		sendAdminNotificationEmail({
			kind: "contact_enquiry",
			subjectTitle: `${enquiryLabel} — ${input.name}`,
			submittedByName: input.name,
			submittedByEmail: input.email,
			submittedAtLabel,
			statusBadge: "New Enquiry",
			details: [
				{ label: "Reference", value: referenceCode },
				{ label: "Enquiry Type", value: enquiryLabel },
				...(input.phone ? [{ label: "Phone", value: input.phone }] : []),
				...(input.organisation ? [{ label: "Organisation", value: input.organisation }] : []),
				{ label: "Message", value: input.message },
			],
			adminDashboardUrl: buildEmailUrl("/admin/submissions"),
		}),
	]);
}

/**
 * Processes public Contact Form submissions with defense-in-depth:
 * sliding-window rate limit -> same-origin CSRF -> honeypot -> Zod v4 validation ->
 * reCAPTCHA v3 -> Neon Postgres persistence -> non-blocking Brevo confirmation & staff alert.
 */
export async function handleContactPost(
	request: Request,
	deps: ContactRouteDeps = {},
): Promise<NextResponse> {
	const ip = getClientIp(request);
	const rateCheck = (deps.checkRateLimitFn ?? checkRateLimit)(
		`contact:${ip}`,
		RATE_LIMIT_PRESETS.contact_submit,
	);
	if (!rateCheck.allowed) {
		return rateLimitResponse(rateCheck);
	}

	const csrf = (deps.verifySameOriginFn ?? verifySameOrigin)(request);
	if (!csrf.ok) {
		return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
	}

	let rawBody: Record<string, unknown>;
	try {
		const parsedJson = (await request.json()) as unknown;
		if (!parsedJson || typeof parsedJson !== "object" || Array.isArray(parsedJson)) {
			return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
		}
		rawBody = parsedJson as Record<string, unknown>;
	} catch {
		return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
	}

	if (isHoneypotTriggered(rawBody.website)) {
		return NextResponse.json({ ok: true, referenceCode: "ENQ-RECEIVED" }, { status: 200 });
	}

	const parsed = contactSubmissionSchema.safeParse(rawBody);
	if (!parsed.success) {
		return NextResponse.json(
			{
				error: parsed.error.issues[0]?.message ?? "Please check your form entries.",
				details: parsed.error.issues.map((issue) => ({
					path: issue.path.join("."),
					message: issue.message,
				})),
			},
			{ status: 400 },
		);
	}

	const recaptchaConfigured = Boolean(process.env.RECAPTCHA_SECRET_KEY?.trim());
	if (deps.verifyRecaptchaFn || recaptchaConfigured) {
		const verifyFn =
			deps.verifyRecaptchaFn ??
			((token: string | null | undefined, remoteIp: string) =>
				verifyRecaptchaToken(token, "contact_submit", { remoteIp }));

		const captcha = await verifyFn(parsed.data.recaptchaToken, ip);
		if (!captcha.ok) {
			return NextResponse.json(
				{ error: "Security check failed. Please refresh and try again." },
				{ status: 403 },
			);
		}
	}

	const saved = await (deps.insertSubmission ?? defaultInsertSubmission)(parsed.data);
	const referenceCode = `ENQ-${saved.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
	const submittedAtLabel = SUBMITTED_AT_FORMATTER.format(new Date());

	const dispatchTask = async () => {
		try {
			await (deps.dispatchEmails ?? defaultDispatchEmails)({
				input: parsed.data,
				referenceCode,
				submittedAtLabel,
			});
		} catch {
			// Email delivery hiccups must never roll back a persisted contact enquiry.
		}
	};

	if (deps.scheduleBackground) {
		deps.scheduleBackground(dispatchTask);
	} else {
		try {
			after(dispatchTask);
		} catch {
			void dispatchTask();
		}
	}

	return NextResponse.json({ ok: true, referenceCode }, { status: 200 });
}
