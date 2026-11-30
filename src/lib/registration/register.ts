import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { after, NextResponse } from "next/server";
import { getPoolDb } from "@/db";
import {
	eventRegistrations,
	events,
	programmeRegistrations,
	programmes,
	type RegistrationAnswers,
} from "@/db/schema";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { buildDynamicRegistrationSchema, type DynamicFormFieldDef } from "@/lib/dynamic-zod";
import { generateIcsAttachment } from "@/lib/email/ics";
import {
	sendAdminNotificationEmail,
	sendEventRegistrationConfirmedEmail,
	sendEventWaitlistedEmail,
	sendProgrammeRegistrationConfirmedEmail,
	sendProgrammeWaitlistedEmail,
} from "@/lib/email/send";
import { buildEmailUrl } from "@/lib/email/url";
import { resolveEventDetailBySlug, resolveProgrammeDetailBySlug } from "@/lib/queries/resources";
import {
	checkRateLimit,
	getClientIp,
	RATE_LIMIT_PRESETS,
	rateLimitResponse,
} from "@/lib/rate-limit";
import { isHoneypotTriggered, verifyRecaptchaToken } from "@/lib/recaptcha";
import { verifySameOrigin } from "@/lib/security/csrf";

export type RegistrationKind = "event" | "programme";

export interface TargetResourceDescriptor {
	id: string;
	slug: string;
	title: string;
	registrationEnabled: boolean;
	capacity: number | null;
	waitlistEnabled: boolean;
	registrationOpensAt: Date | null;
	registrationClosesAt: Date | null;
	confirmationMessage: string | null;
	venueLabel: string;
	dateOrScheduleLabel: string;
	ageGroupLabel?: string;
	startAt?: Date;
	endAt?: Date;
	summary?: string;
	formFields: DynamicFormFieldDef[];
}

export interface ReserveSeatResult {
	outcome: "confirmed" | "waitlisted" | "full";
	registrationCode?: string;
	remainingSpots?: number | null;
	waitlistPosition?: number;
}

export interface RegistrationDeps {
	checkRateLimitFn?: typeof checkRateLimit;
	verifySameOriginFn?: typeof verifySameOrigin;
	verifyRecaptchaFn?: (
		token: string | null | undefined,
		remoteIp: string,
	) => Promise<{ ok: boolean }>;
	loadTargetFn?: (kind: RegistrationKind, slug: string) => Promise<TargetResourceDescriptor | null>;
	reserveSeatFn?: (params: {
		kind: RegistrationKind;
		target: TargetResourceDescriptor;
		primaryName: string;
		primaryEmail: string;
		primaryPhone: string | null;
		attendeeCount: number;
		answers: RegistrationAnswers;
		ipHash: string;
	}) => Promise<ReserveSeatResult>;
	invalidateTagsFn?: (tags: string[]) => void;
	dispatchEmailsFn?: (params: {
		kind: RegistrationKind;
		target: TargetResourceDescriptor;
		outcome: "confirmed" | "waitlisted";
		registrationCode: string;
		waitlistPosition?: number;
		primaryName: string;
		primaryEmail: string;
		primaryPhone: string | null;
		attendeeCount: number;
		answers: { label: string; value: string }[];
		submittedAtLabel: string;
	}) => Promise<void>;
	scheduleBackgroundFn?: (task: () => Promise<void>) => void;
}

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "full",
	timeStyle: "short",
});

const SUBMITTED_AT_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "medium",
	timeStyle: "short",
});

function hashIpAddress(ip: string): string {
	return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

function generateRegistrationCode(kind: RegistrationKind): string {
	const prefix = kind === "event" ? "ML-EVT" : "ML-PRG";
	const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
	return `${prefix}-${suffix}`;
}

function formatSubmittedAnswers(
	fields: DynamicFormFieldDef[],
	answers: Record<string, unknown>,
): { label: string; value: string }[] {
	const items: { label: string; value: string }[] = [];
	for (const field of fields) {
		const raw = answers[field.fieldKey];
		if (raw === undefined || raw === null || raw === "") {
			continue;
		}
		items.push({
			label: field.label,
			value: typeof raw === "boolean" ? (raw ? "Yes" : "No") : String(raw),
		});
	}
	return items;
}

async function defaultLoadTarget(
	kind: RegistrationKind,
	slug: string,
): Promise<TargetResourceDescriptor | null> {
	if (kind === "event") {
		const found = await resolveEventDetailBySlug(slug);
		if (!found) {
			return null;
		}
		const { event, formFields } = found;
		return {
			id: event.id,
			slug: event.slug,
			title: event.title,
			registrationEnabled: event.registrationEnabled,
			capacity: event.capacity,
			waitlistEnabled: event.waitlistEnabled,
			registrationOpensAt: event.registrationOpensAt,
			registrationClosesAt: event.registrationClosesAt,
			confirmationMessage: event.confirmationMessage,
			venueLabel: `${event.venueName}, ${event.venueAddress}`,
			dateOrScheduleLabel: DATE_TIME_FORMATTER.format(event.startAt),
			startAt: event.startAt,
			endAt: event.endAt,
			summary: event.summary,
			formFields,
		};
	}

	const found = await resolveProgrammeDetailBySlug(slug);
	if (!found) {
		return null;
	}
	const { programme, formFields } = found;
	return {
		id: programme.id,
		slug: programme.slug,
		title: programme.title,
		registrationEnabled: programme.registrationEnabled,
		capacity: programme.capacity,
		waitlistEnabled: programme.waitlistEnabled,
		registrationOpensAt: programme.registrationOpensAt,
		registrationClosesAt: programme.registrationClosesAt,
		confirmationMessage: programme.confirmationMessage,
		venueLabel: programme.venueText,
		dateOrScheduleLabel: programme.scheduleText,
		ageGroupLabel: programme.ageRange,
		summary: programme.summary,
		formFields,
	};
}

async function defaultReserveSeat(params: {
	kind: RegistrationKind;
	target: TargetResourceDescriptor;
	primaryName: string;
	primaryEmail: string;
	primaryPhone: string | null;
	attendeeCount: number;
	answers: RegistrationAnswers;
	ipHash: string;
}): Promise<ReserveSeatResult> {
	const poolDb = getPoolDb();
	const { kind, target, primaryName, primaryEmail, primaryPhone, attendeeCount, answers, ipHash } =
		params;
	const registrationCode = generateRegistrationCode(kind);

	return poolDb.transaction(async (tx) => {
		if (kind === "event") {
			const [locked] = await tx
				.select({
					id: events.id,
					capacity: events.capacity,
					waitlistEnabled: events.waitlistEnabled,
				})
				.from(events)
				.where(eq(events.id, target.id))
				.for("update");

			if (!locked) {
				throw new Error("Target event no longer exists.");
			}

			const [sumRow] = await tx
				.select({
					total: sql<number>`coalesce(sum(${eventRegistrations.attendeeCount}), 0)::int`,
				})
				.from(eventRegistrations)
				.where(
					and(
						eq(eventRegistrations.eventId, locked.id),
						eq(eventRegistrations.status, "confirmed"),
					),
				);

			const confirmedTotal = Number(sumRow?.total ?? 0);
			const fitsCapacity =
				locked.capacity === null || confirmedTotal + attendeeCount <= locked.capacity;

			if (!fitsCapacity && !locked.waitlistEnabled) {
				return { outcome: "full" as const };
			}

			const status = fitsCapacity ? ("confirmed" as const) : ("waitlisted" as const);
			let waitlistPosition: number | undefined;

			if (status === "waitlisted") {
				const [waitRow] = await tx
					.select({
						count: sql<number>`count(*)::int`,
					})
					.from(eventRegistrations)
					.where(
						and(
							eq(eventRegistrations.eventId, locked.id),
							eq(eventRegistrations.status, "waitlisted"),
						),
					);
				waitlistPosition = Number(waitRow?.count ?? 0) + 1;
			}

			await tx.insert(eventRegistrations).values({
				eventId: locked.id,
				registrationCode,
				primaryName,
				primaryEmail,
				primaryPhone,
				attendeeCount,
				answersJson: answers,
				status,
				consentGiven: true,
				ipHash,
			});

			const nextRemaining =
				locked.capacity === null
					? null
					: Math.max(
							0,
							locked.capacity - (confirmedTotal + (status === "confirmed" ? attendeeCount : 0)),
						);

			return {
				outcome: status,
				registrationCode,
				remainingSpots: nextRemaining,
				waitlistPosition,
			};
		}

		// Programme transaction with row-level lock
		const [locked] = await tx
			.select({
				id: programmes.id,
				capacity: programmes.capacity,
				waitlistEnabled: programmes.waitlistEnabled,
			})
			.from(programmes)
			.where(eq(programmes.id, target.id))
			.for("update");

		if (!locked) {
			throw new Error("Target programme no longer exists.");
		}

		const [sumRow] = await tx
			.select({
				total: sql<number>`coalesce(sum(${programmeRegistrations.attendeeCount}), 0)::int`,
			})
			.from(programmeRegistrations)
			.where(
				and(
					eq(programmeRegistrations.programmeId, locked.id),
					eq(programmeRegistrations.status, "confirmed"),
				),
			);

		const confirmedTotal = Number(sumRow?.total ?? 0);
		const fitsCapacity =
			locked.capacity === null || confirmedTotal + attendeeCount <= locked.capacity;

		if (!fitsCapacity && !locked.waitlistEnabled) {
			return { outcome: "full" as const };
		}

		const status = fitsCapacity ? ("confirmed" as const) : ("waitlisted" as const);
		let waitlistPosition: number | undefined;

		if (status === "waitlisted") {
			const [waitRow] = await tx
				.select({
					count: sql<number>`count(*)::int`,
				})
				.from(programmeRegistrations)
				.where(
					and(
						eq(programmeRegistrations.programmeId, locked.id),
						eq(programmeRegistrations.status, "waitlisted"),
					),
				);
			waitlistPosition = Number(waitRow?.count ?? 0) + 1;
		}

		await tx.insert(programmeRegistrations).values({
			programmeId: locked.id,
			registrationCode,
			primaryName,
			primaryEmail,
			primaryPhone,
			attendeeCount,
			answersJson: answers,
			status,
			consentGiven: true,
			ipHash,
		});

		const nextRemaining =
			locked.capacity === null
				? null
				: Math.max(
						0,
						locked.capacity - (confirmedTotal + (status === "confirmed" ? attendeeCount : 0)),
					);

		return {
			outcome: status,
			registrationCode,
			remainingSpots: nextRemaining,
			waitlistPosition,
		};
	});
}

async function defaultDispatchEmails(params: {
	kind: RegistrationKind;
	target: TargetResourceDescriptor;
	outcome: "confirmed" | "waitlisted";
	registrationCode: string;
	waitlistPosition?: number;
	primaryName: string;
	primaryEmail: string;
	primaryPhone: string | null;
	attendeeCount: number;
	answers: { label: string; value: string }[];
	submittedAtLabel: string;
}): Promise<void> {
	const {
		kind,
		target,
		outcome,
		registrationCode,
		waitlistPosition,
		primaryName,
		primaryEmail,
		primaryPhone,
		attendeeCount,
		answers,
		submittedAtLabel,
	} = params;

	const recipient = { email: primaryEmail, name: primaryName };

	if (kind === "event") {
		const eventUrl = buildEmailUrl(`/events/${target.slug}`);
		const userPromise =
			outcome === "confirmed"
				? (() => {
						const icsAttachment = target.startAt
							? [
									generateIcsAttachment(
										{
											uid: `${target.slug}-${registrationCode}`,
											title: target.title,
											description: target.summary,
											location: target.venueLabel,
											startAt: target.startAt,
											endAt: target.endAt,
											url: eventUrl,
										},
										`${target.slug}.ics`,
									),
								]
							: undefined;
						return sendEventRegistrationConfirmedEmail(
							recipient,
							{
								recipientName: primaryName,
								eventTitle: target.title,
								eventDateLabel: target.dateOrScheduleLabel,
								eventLocation: target.venueLabel,
								referenceCode: registrationCode,
								eventUrl,
								answers,
							},
							icsAttachment,
						);
					})()
				: sendEventWaitlistedEmail(recipient, {
						recipientName: primaryName,
						eventTitle: target.title,
						eventDateLabel: target.dateOrScheduleLabel,
						eventLocation: target.venueLabel,
						referenceCode: registrationCode,
						waitlistPosition,
						eventUrl,
					});

		const adminPromise = sendAdminNotificationEmail({
			kind: "event_registration",
			subjectTitle: `${target.title} (${outcome === "confirmed" ? "Confirmed" : "Waitlist"})`,
			submittedByName: primaryName,
			submittedByEmail: primaryEmail,
			submittedAtLabel,
			statusBadge: outcome === "confirmed" ? "Confirmed" : "Waitlisted",
			details: [
				{ label: "Reference", value: registrationCode },
				{ label: "Places", value: String(attendeeCount) },
				...(primaryPhone ? [{ label: "Phone", value: primaryPhone }] : []),
				...answers,
			],
			adminDashboardUrl: buildEmailUrl("/admin/events"),
		});

		await Promise.allSettled([userPromise, adminPromise]);
		return;
	}

	const programmeUrl = buildEmailUrl(`/programmes/${target.slug}`);
	const userPromise =
		outcome === "confirmed"
			? sendProgrammeRegistrationConfirmedEmail(recipient, {
					recipientName: primaryName,
					programmeTitle: target.title,
					scheduleLabel: target.dateOrScheduleLabel,
					ageGroupLabel: target.ageGroupLabel ?? "Open to children aged 6–12",
					venueLabel: target.venueLabel,
					referenceCode: registrationCode,
					programmeUrl,
					answers,
				})
			: sendProgrammeWaitlistedEmail(recipient, {
					recipientName: primaryName,
					programmeTitle: target.title,
					scheduleLabel: target.dateOrScheduleLabel,
					venueLabel: target.venueLabel,
					referenceCode: registrationCode,
					waitlistPosition,
					programmeUrl,
				});

	const adminPromise = sendAdminNotificationEmail({
		kind: "programme_registration",
		subjectTitle: `${target.title} (${outcome === "confirmed" ? "Confirmed" : "Waitlist"})`,
		submittedByName: primaryName,
		submittedByEmail: primaryEmail,
		submittedAtLabel,
		statusBadge: outcome === "confirmed" ? "Confirmed" : "Waitlisted",
		details: [
			{ label: "Reference", value: registrationCode },
			{ label: "Places", value: String(attendeeCount) },
			...(primaryPhone ? [{ label: "Phone", value: primaryPhone }] : []),
			...answers,
		],
		adminDashboardUrl: buildEmailUrl("/admin/programmes"),
	});

	await Promise.allSettled([userPromise, adminPromise]);
}

/**
 * Shared Event & Programme registration handler:
 * rate limit -> CSRF -> honeypot -> target check & booking window -> Zod v4 dynamic validation ->
 * reCAPTCHA v3 -> Postgres transaction row lock (`FOR UPDATE`) -> cache invalidation -> Brevo emails.
 */
export async function handleResourceRegistration(
	request: Request,
	kind: RegistrationKind,
	slug: string,
	deps: RegistrationDeps = {},
): Promise<NextResponse> {
	const ip = getClientIp(request);
	const preset =
		kind === "event" ? RATE_LIMIT_PRESETS.event_register : RATE_LIMIT_PRESETS.programme_register;
	const rateCheck = (deps.checkRateLimitFn ?? checkRateLimit)(`${kind}_reg:${slug}:${ip}`, preset);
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
			return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
		}
		rawBody = parsedJson as Record<string, unknown>;
	} catch {
		return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
	}

	if (isHoneypotTriggered(rawBody.website)) {
		return NextResponse.json(
			{ ok: true, status: "confirmed", registrationCode: "ML-RECEIVED" },
			{ status: 200 },
		);
	}

	const target = await (deps.loadTargetFn ?? defaultLoadTarget)(kind, slug);
	if (!target) {
		return NextResponse.json(
			{ error: `${kind === "event" ? "Event" : "Programme"} not found` },
			{ status: 404 },
		);
	}

	if (!target.registrationEnabled) {
		return NextResponse.json(
			{ error: "Online registration is currently closed for this item." },
			{ status: 403 },
		);
	}

	const now = Date.now();
	if (target.registrationOpensAt && now < target.registrationOpensAt.getTime()) {
		return NextResponse.json(
			{ error: "Registration has not opened yet for this session." },
			{ status: 403 },
		);
	}
	if (target.registrationClosesAt && now > target.registrationClosesAt.getTime()) {
		return NextResponse.json(
			{ error: "Online registration has now closed for this session." },
			{ status: 403 },
		);
	}

	const schema = buildDynamicRegistrationSchema(target.formFields);
	const parsed = schema.safeParse(rawBody);
	if (!parsed.success) {
		return NextResponse.json(
			{
				error: parsed.error.issues[0]?.message ?? "Please check your registration details.",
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
		const action = kind === "event" ? "event_register" : "programme_register";
		const verifyFn =
			deps.verifyRecaptchaFn ??
			((token: string | null | undefined, remoteIp: string) =>
				verifyRecaptchaToken(token, action, { remoteIp }));

		const captcha = await verifyFn(parsed.data.recaptchaToken, ip);
		if (!captcha.ok) {
			return NextResponse.json(
				{ error: "Security check failed. Please refresh and try again." },
				{ status: 403 },
			);
		}
	}

	const reservation = await (deps.reserveSeatFn ?? defaultReserveSeat)({
		kind,
		target,
		primaryName: parsed.data.primaryName,
		primaryEmail: parsed.data.primaryEmail,
		primaryPhone: parsed.data.primaryPhone ? parsed.data.primaryPhone : null,
		attendeeCount: parsed.data.attendeeCount,
		answers: (parsed.data.answers ?? {}) as RegistrationAnswers,
		ipHash: hashIpAddress(ip),
	});

	if (reservation.outcome === "full") {
		return NextResponse.json({ error: "Registration has reached full capacity." }, { status: 409 });
	}

	const registrationCode = reservation.registrationCode ?? generateRegistrationCode(kind);
	const tags =
		kind === "event"
			? [CACHE_TAGS.events, CACHE_TAGS.event(slug)]
			: [CACHE_TAGS.programmes, CACHE_TAGS.programme(slug)];

	if (deps.invalidateTagsFn) {
		deps.invalidateTagsFn(tags);
	} else {
		invalidateCacheTags(tags);
	}

	const formattedAnswers = formatSubmittedAnswers(
		target.formFields,
		(parsed.data.answers ?? {}) as Record<string, unknown>,
	);
	const submittedAtLabel = SUBMITTED_AT_FORMATTER.format(new Date());
	const outcome = reservation.outcome;

	const dispatchTask = async () => {
		try {
			await (deps.dispatchEmailsFn ?? defaultDispatchEmails)({
				kind,
				target,
				outcome,
				registrationCode,
				waitlistPosition: reservation.waitlistPosition,
				primaryName: parsed.data.primaryName,
				primaryEmail: parsed.data.primaryEmail,
				primaryPhone: parsed.data.primaryPhone ? parsed.data.primaryPhone : null,
				attendeeCount: parsed.data.attendeeCount,
				answers: formattedAnswers,
				submittedAtLabel,
			});
		} catch {
			// Email errors should never fail a committed seat reservation.
		}
	};

	if (deps.scheduleBackgroundFn) {
		deps.scheduleBackgroundFn(dispatchTask);
	} else {
		try {
			after(dispatchTask);
		} catch {
			void dispatchTask();
		}
	}

	const defaultConfirmation =
		outcome === "confirmed"
			? (target.confirmationMessage ??
				`Your registration for ${target.title} is confirmed! Reference: ${registrationCode}.`)
			: `Spaces are currently full, so we have added your registration to our priority waitlist (Reference: ${registrationCode}).`;

	return NextResponse.json(
		{
			ok: true,
			status: outcome,
			registrationCode,
			remainingSpots: reservation.remainingSpots ?? null,
			waitlistPosition: reservation.waitlistPosition ?? null,
			confirmationMessage: defaultConfirmation,
		},
		{ status: 200 },
	);
}
