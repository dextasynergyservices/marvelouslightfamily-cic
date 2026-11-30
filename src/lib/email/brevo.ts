import { type Brevo, BrevoClient } from "@getbrevo/brevo";
import type { EmailProvider, SendEmailInput, SendEmailResult } from "./provider";

export interface BrevoProviderConfig {
	apiKey: string;
	defaultFromName: string;
	defaultFromAddress: string;
}

/**
 * Transactional email provider powered by `@getbrevo/brevo` v6 SDK,
 * supporting base64 attachments (`.ics` invites) and HTTPS Cloudinary file/image attachments.
 */
export class BrevoEmailProvider implements EmailProvider {
	private readonly client: BrevoClient;
	private readonly defaultFromName: string;
	private readonly defaultFromAddress: string;

	constructor(config: BrevoProviderConfig, clientOverride?: BrevoClient) {
		this.client = clientOverride ?? new BrevoClient({ apiKey: config.apiKey });
		this.defaultFromName = config.defaultFromName;
		this.defaultFromAddress = config.defaultFromAddress;
	}

	async send(input: SendEmailInput): Promise<SendEmailResult> {
		const sender = {
			email: input.from?.email ?? this.defaultFromAddress,
			name: input.from?.name ?? this.defaultFromName,
		};

		const attachments: Brevo.SendTransacEmailRequest.Attachment.Item[] | undefined =
			input.attachments && input.attachments.length > 0
				? input.attachments.map((item) => ({
						name: item.name,
						...(item.content ? { content: item.content } : {}),
						...(item.url ? { url: item.url } : {}),
					}))
				: undefined;

		const request: Brevo.SendTransacEmailRequest = {
			sender,
			to: input.to.map((recipient) => ({
				email: recipient.email,
				...(recipient.name ? { name: recipient.name } : {}),
			})),
			...(input.cc && input.cc.length > 0
				? {
						cc: input.cc.map((recipient) => ({
							email: recipient.email,
							...(recipient.name ? { name: recipient.name } : {}),
						})),
					}
				: {}),
			...(input.bcc && input.bcc.length > 0
				? {
						bcc: input.bcc.map((recipient) => ({
							email: recipient.email,
							...(recipient.name ? { name: recipient.name } : {}),
						})),
					}
				: {}),
			...(input.replyTo
				? {
						replyTo: {
							email: input.replyTo.email,
							...(input.replyTo.name ? { name: input.replyTo.name } : {}),
						},
					}
				: {}),
			subject: input.subject,
			htmlContent: input.htmlContent,
			...(input.textContent ? { textContent: input.textContent } : {}),
			...(attachments ? { attachment: attachments } : {}),
			...(input.tags && input.tags.length > 0 ? { tags: input.tags } : {}),
			...(input.headers ? { headers: input.headers } : {}),
		};

		const response = await this.client.transactionalEmails.sendTransacEmail(request);
		const messageIds = response.messageIds ?? (response.messageId ? [response.messageId] : []);

		return {
			provider: "brevo",
			messageId: response.messageId ?? messageIds[0],
			messageIds,
		};
	}
}
