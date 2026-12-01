import { z } from "zod";
import { db } from "@/db";
import { emailBroadcastLogs } from "@/db/schema/security";
import type { EmailProvider } from "@/lib/email/provider";
import { sendRegistrantBroadcastEmail } from "@/lib/email/send";
import { checkRateLimit, RATE_LIMIT_PRESETS } from "@/lib/rate-limit";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { logAuditEvent } from "@/lib/security/auth-guard";
import {
	ALLOWED_BROADCAST_MIME_TYPES,
	MAX_BROADCAST_ATTACHMENT_BYTES,
} from "./broadcast-constants";

export { ALLOWED_BROADCAST_MIME_TYPES, MAX_BROADCAST_ATTACHMENT_BYTES };

export const broadcastAttachmentSchema = z.object({
	name: z.string().trim().min(1).max(160),
	url: z.string().trim().url("Attachment URL must be a valid HTTPS URL."),
	mimeType: z
		.string()
		.trim()
		.refine(
			(mime) => ALLOWED_BROADCAST_MIME_TYPES.has(mime),
			"Disallowed attachment file type. Only PDF, PNG, JPG, WebP, and DOCX are supported.",
		),
	bytes: z.number().int().min(1).max(MAX_BROADCAST_ATTACHMENT_BYTES),
});

export const broadcastPayloadSchema = z
	.object({
		recipientIds: z.array(z.string().uuid()).min(1, "Select at least one registrant."),
		subject: z.string().trim().min(2, "Email subject is required.").max(180),
		bodyHtml: z.string().trim().min(5, "Email message body is required."),
		inlineImageUrl: z.string().trim().url().optional().nullable(),
		inlineImageAlt: z.string().trim().max(240).optional().nullable(),
		attachments: z.array(broadcastAttachmentSchema).max(5).default([]),
	})
	.superRefine((payload, ctx) => {
		const totalBytes = payload.attachments.reduce((sum, item) => sum + item.bytes, 0);
		if (totalBytes > MAX_BROADCAST_ATTACHMENT_BYTES) {
			ctx.addIssue({
				code: "custom",
				message: "Total combined attachment size must not exceed 10 MB.",
				path: ["attachments"],
			});
		}
	});

export interface BroadcastRecipientRow {
	id: string;
	primaryName: string;
	primaryEmail: string;
	registrationCode: string;
}

/**
 * Replaces safe personalization placeholders (`{{name}}`, `{{registration_code}}`) per recipient
 * while keeping HTML sanitized.
 */
export function interpolateBroadcastTokens(
	sanitizedHtml: string,
	recipient: Pick<BroadcastRecipientRow, "primaryName" | "registrationCode">,
): string {
	return sanitizedHtml
		.replace(/\{\{\s*name\s*\}\}/gi, recipient.primaryName)
		.replace(/\{\{\s*registration_code\s*\}\}/gi, recipient.registrationCode);
}

export interface DispatchBroadcastInput {
	targetType: "event" | "programme";
	targetId: string;
	contextLabel: string;
	ctaUrl?: string;
	recipients: BroadcastRecipientRow[];
	subject: string;
	bodyHtml: string;
	inlineImageUrl?: string | null;
	inlineImageAlt?: string | null;
	attachments: Array<{ name: string; url: string; mimeType: string; bytes: number }>;
	actorUserId: string;
	actorEmail: string;
	ipAddress: string;
	provider?: EmailProvider;
	rateLimitFn?: typeof checkRateLimit;
	sendEmailFn?: typeof sendRegistrantBroadcastEmail;
}

export async function dispatchRegistrantBroadcast(
	input: DispatchBroadcastInput,
): Promise<
	| { ok: true; sentCount: number; messageIds: string[] }
	| { ok: false; status: 400 | 429; error: string; retryAfterSeconds?: number }
> {
	const rate = (input.rateLimitFn ?? checkRateLimit)(
		`admin_email_broadcast:${input.actorUserId}`,
		RATE_LIMIT_PRESETS.admin_email_broadcast,
	);
	if (!rate.allowed) {
		return {
			ok: false,
			status: 429,
			error: "Broadcast rate limit reached. Please try again later.",
			retryAfterSeconds: rate.retryAfterSeconds,
		};
	}

	if (input.recipients.length === 0) {
		return { ok: false, status: 400, error: "No matching registrants selected." };
	}

	const cleanTemplateHtml = sanitizeRichHtml(input.bodyHtml);
	const messageIds: string[] = [];
	const emailAttachments = input.attachments.map((att) => ({
		name: att.name,
		url: att.url,
		contentType: att.mimeType,
	}));

	const sender = input.sendEmailFn ?? sendRegistrantBroadcastEmail;

	// Send individually per recipient so families never see other registrants' email addresses.
	for (const recipient of input.recipients) {
		const personalizedHtml = interpolateBroadcastTokens(cleanTemplateHtml, recipient);
		const res = await sender(
			[{ email: recipient.primaryEmail, name: recipient.primaryName }],
			{
				recipientName: recipient.primaryName,
				subject: input.subject,
				contextLabel: input.contextLabel,
				bodyHtml: personalizedHtml,
				inlineImageUrl: input.inlineImageUrl ?? undefined,
				inlineImageAlt: input.inlineImageAlt ?? undefined,
				attachments: input.attachments.map((att) => ({
					name: att.name,
					url: att.url,
					mimeType: att.mimeType,
				})),
				ctaUrl: input.ctaUrl,
				ctaLabel: input.ctaUrl ? "View Details" : undefined,
			},
			emailAttachments.length > 0 ? emailAttachments : undefined,
			input.provider,
		);

		if (res.messageId) {
			messageIds.push(res.messageId);
		} else if (res.messageIds.length > 0) {
			messageIds.push(...res.messageIds);
		}
	}

	await db.insert(emailBroadcastLogs).values({
		targetType: input.targetType,
		targetId: input.targetId,
		sentByUserId: input.actorUserId,
		subject: input.subject,
		bodyHtml: cleanTemplateHtml,
		recipientCount: input.recipients.length,
		recipientIdsJson: input.recipients.map((r) => r.id),
		attachmentsJson: input.attachments,
		providerMessageIdsJson: messageIds,
	});

	await logAuditEvent({
		actorUserId: input.actorUserId,
		actorEmail: input.actorEmail,
		action: `${input.targetType}.email_broadcast`,
		entityType: input.targetType,
		entityId: input.targetId,
		metadata: {
			recipientCount: input.recipients.length,
			attachmentCount: input.attachments.length,
			subject: input.subject,
		},
		ipAddress: input.ipAddress,
	});

	return { ok: true, sentCount: input.recipients.length, messageIds };
}
