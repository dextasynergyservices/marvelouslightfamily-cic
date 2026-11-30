import type { ReactElement } from "react";
import { render } from "react-email";
import AdminInviteEmail, { type AdminInviteEmailProps } from "@/emails/AdminInviteEmail";
import AdminNotificationEmail, {
	type AdminNotificationEmailProps,
} from "@/emails/AdminNotificationEmail";
import AdminPasswordResetEmail, {
	type AdminPasswordResetEmailProps,
} from "@/emails/AdminPasswordResetEmail";
import ContactConfirmationEmail, {
	type ContactConfirmationEmailProps,
} from "@/emails/ContactConfirmationEmail";
import EventRegistrationConfirmedEmail, {
	type EventRegistrationConfirmedEmailProps,
} from "@/emails/EventRegistrationConfirmedEmail";
import EventWaitlistedEmail, {
	type EventWaitlistedEmailProps,
} from "@/emails/EventWaitlistedEmail";
import ProgrammeRegistrationConfirmedEmail, {
	type ProgrammeRegistrationConfirmedEmailProps,
} from "@/emails/ProgrammeRegistrationConfirmedEmail";
import ProgrammeWaitlistedEmail, {
	type ProgrammeWaitlistedEmailProps,
} from "@/emails/ProgrammeWaitlistedEmail";
import RegistrantBroadcastEmail, {
	type RegistrantBroadcastEmailProps,
} from "@/emails/RegistrantBroadcastEmail";
import { getServerEnv, requireBrevoEnv } from "@/lib/env";
import { BrevoEmailProvider } from "./brevo";
import type { EmailAttachment, EmailProvider, EmailRecipient, SendEmailResult } from "./provider";
import { getEmailAppUrl } from "./url";

export interface DispatchEmailOptions {
	to: EmailRecipient[];
	cc?: EmailRecipient[];
	bcc?: EmailRecipient[];
	replyTo?: EmailRecipient;
	subject: string;
	attachments?: EmailAttachment[];
	tags?: string[];
	provider?: EmailProvider;
}

/** Instantiates the configured transactional email provider (Brevo). */
export function getEmailProvider(): EmailProvider {
	const brevoEnv = requireBrevoEnv();
	return new BrevoEmailProvider({
		apiKey: brevoEnv.apiKey,
		defaultFromName: brevoEnv.fromName,
		defaultFromAddress: brevoEnv.fromAddress,
	});
}

/** Renders a React Email v6 component to HTML + plain text and sends it via `EmailProvider`. */
export async function renderAndSendEmail(
	element: ReactElement,
	options: DispatchEmailOptions,
): Promise<SendEmailResult> {
	const [htmlContent, textContent] = await Promise.all([
		render(element),
		render(element, { plainText: true }),
	]);

	const provider = options.provider ?? getEmailProvider();
	return provider.send({
		to: options.to,
		cc: options.cc,
		bcc: options.bcc,
		replyTo: options.replyTo,
		subject: options.subject,
		htmlContent,
		textContent,
		attachments: options.attachments,
		tags: options.tags,
	});
}

function withAppUrl<T extends { appUrl?: string }>(props: T): T {
	return {
		...props,
		appUrl: props.appUrl ?? getEmailAppUrl(),
	};
}

export async function sendEventRegistrationConfirmedEmail(
	to: EmailRecipient,
	props: EventRegistrationConfirmedEmailProps,
	attachments?: EmailAttachment[],
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(EventRegistrationConfirmedEmail(withAppUrl(props)), {
		to: [to],
		subject: `Confirmed: ${props.eventTitle} — Marvellous Light Family CIC`,
		attachments,
		tags: ["event-registration-confirmed"],
		provider,
	});
}

export async function sendEventWaitlistedEmail(
	to: EmailRecipient,
	props: EventWaitlistedEmailProps,
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(EventWaitlistedEmail(withAppUrl(props)), {
		to: [to],
		subject: `Waitlist Confirmation: ${props.eventTitle}`,
		tags: ["event-registration-waitlisted"],
		provider,
	});
}

export async function sendProgrammeRegistrationConfirmedEmail(
	to: EmailRecipient,
	props: ProgrammeRegistrationConfirmedEmailProps,
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(ProgrammeRegistrationConfirmedEmail(withAppUrl(props)), {
		to: [to],
		subject: `Welcome to ${props.programmeTitle} — Marvellous Light Family CIC`,
		tags: ["programme-registration-confirmed"],
		provider,
	});
}

export async function sendProgrammeWaitlistedEmail(
	to: EmailRecipient,
	props: ProgrammeWaitlistedEmailProps,
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(ProgrammeWaitlistedEmail(withAppUrl(props)), {
		to: [to],
		subject: `Programme Waitlist: ${props.programmeTitle}`,
		tags: ["programme-registration-waitlisted"],
		provider,
	});
}

export async function sendContactConfirmationEmail(
	to: EmailRecipient,
	props: ContactConfirmationEmailProps,
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(ContactConfirmationEmail(withAppUrl(props)), {
		to: [to],
		subject: "We Received Your Enquiry — Marvellous Light Family CIC",
		tags: ["contact-confirmation"],
		provider,
	});
}

export async function sendAdminNotificationEmail(
	props: AdminNotificationEmailProps,
	recipientEmail?: string,
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	const adminEmail = recipientEmail ?? getServerEnv().ADMIN_NOTIFICATION_EMAIL;
	return renderAndSendEmail(AdminNotificationEmail(withAppUrl(props)), {
		to: [{ email: adminEmail, name: "Marvellous Light Admin" }],
		subject: `[Admin Alert] ${props.subjectTitle}`,
		tags: ["admin-notification", props.kind],
		provider,
	});
}

export async function sendAdminInviteEmail(
	to: EmailRecipient,
	props: AdminInviteEmailProps,
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(AdminInviteEmail(withAppUrl(props)), {
		to: [to],
		subject: "You Are Invited to Marvellous Light Family CIC Staff Portal",
		tags: ["admin-invite"],
		provider,
	});
}

export async function sendAdminPasswordResetEmail(
	to: EmailRecipient,
	props: AdminPasswordResetEmailProps,
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(AdminPasswordResetEmail(withAppUrl(props)), {
		to: [to],
		subject: "Password Reset Request — Marvellous Light Family CIC",
		tags: ["admin-password-reset"],
		provider,
	});
}

export async function sendRegistrantBroadcastEmail(
	recipients: EmailRecipient[],
	props: RegistrantBroadcastEmailProps,
	attachments?: EmailAttachment[],
	provider?: EmailProvider,
): Promise<SendEmailResult> {
	return renderAndSendEmail(RegistrantBroadcastEmail(withAppUrl(props)), {
		to: recipients,
		subject: props.subject,
		attachments,
		tags: ["registrant-broadcast"],
		provider,
	});
}
