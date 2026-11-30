export interface EmailRecipient {
	email: string;
	name?: string;
}

export interface EmailAttachment {
	name: string;
	/** Base64-encoded attachment payload when sending inline bytes (e.g., `.ics`). */
	content?: string;
	/** Absolute HTTPS URL (e.g., Cloudinary asset URL) for remote attachments. */
	url?: string;
	contentType?: string;
}

export interface SendEmailInput {
	to: EmailRecipient[];
	cc?: EmailRecipient[];
	bcc?: EmailRecipient[];
	replyTo?: EmailRecipient;
	from?: EmailRecipient;
	subject: string;
	htmlContent: string;
	textContent?: string;
	attachments?: EmailAttachment[];
	tags?: string[];
	headers?: Record<string, string>;
}

export interface SendEmailResult {
	provider: "brevo";
	messageId?: string;
	messageIds: string[];
}

export interface EmailProvider {
	send(input: SendEmailInput): Promise<SendEmailResult>;
}
