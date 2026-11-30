import { Button, Img, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface RegistrantBroadcastAttachmentItem {
	name: string;
	url: string;
	mimeType?: string;
}

export interface RegistrantBroadcastEmailProps {
	recipientName?: string;
	subject: string;
	contextLabel: string;
	bodyHtml: string;
	inlineImageUrl?: string;
	inlineImageAlt?: string;
	attachments?: RegistrantBroadcastAttachmentItem[];
	ctaLabel?: string;
	ctaUrl?: string;
	appUrl?: string;
}

export function RegistrantBroadcastEmail({
	recipientName,
	subject,
	contextLabel,
	bodyHtml,
	inlineImageUrl,
	inlineImageAlt = "Session information graphic",
	attachments,
	ctaLabel,
	ctaUrl,
	appUrl,
}: RegistrantBroadcastEmailProps) {
	const safeBodyHtml = sanitizeRichHtml(bodyHtml);

	return (
		<EmailLayout
			previewText={subject}
			badgeLabel={contextLabel}
			heading={subject}
			subtitle="Update from Marvellous Light Family CIC"
			accentColor="#13a5b8"
			appUrl={appUrl}
		>
			{recipientName ? <Text style={emailStyles.paragraph}>Dear {recipientName},</Text> : null}

			{inlineImageUrl ? (
				<Section style={{ margin: "0 0 18px" }}>
					<Img
						src={inlineImageUrl}
						alt={inlineImageAlt}
						width="536"
						style={{
							width: "100%",
							maxWidth: "536px",
							height: "auto",
							borderRadius: "12px",
							display: "block",
						}}
					/>
				</Section>
			) : null}

			<Section style={styles.richBody}>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: Sanitized strictly by sanitizeRichHtml allowlist */}
				<div dangerouslySetInnerHTML={{ __html: safeBodyHtml }} />
			</Section>

			{attachments && attachments.length > 0 ? (
				<Section style={emailStyles.detailsBox}>
					<Text style={emailStyles.detailsTitle}>Attached Files &amp; Resources</Text>
					{attachments.map((file) => (
						<Text key={`${file.name}-${file.url}`} style={emailStyles.detailRow}>
							•{" "}
							<a href={file.url} style={styles.attachmentLink}>
								{file.name}
							</a>
						</Text>
					))}
				</Section>
			) : null}

			{ctaLabel && ctaUrl ? (
				<Button href={ctaUrl} style={emailStyles.primaryButton}>
					{ctaLabel}
				</Button>
			) : null}
		</EmailLayout>
	);
}

const styles = {
	richBody: {
		fontSize: "15px",
		lineHeight: "24px",
		color: "#1e293b",
		margin: "0 0 18px",
	} satisfies React.CSSProperties,
	attachmentLink: {
		color: "#13a5b8",
		fontWeight: 600,
		textDecoration: "underline",
	} satisfies React.CSSProperties,
};

RegistrantBroadcastEmail.PreviewProps = {
	recipientName: "Sarah Johnson",
	subject: "What to Bring for This Thursday's Brilliant Minds Session",
	contextLabel: "Brilliant Minds Family Hub",
	bodyHtml:
		"<p>We are excited to welcome you this Thursday from <strong>4:00 PM – 6:00 PM</strong> at Kingstanding Methodist Church Centre.</p><ul><li>Comfortable clothes for sensory and messy play</li><li>Any preferred snacks or comfort items your child enjoys</li></ul><p>Please see the attached welcome sheet ahead of your visit.</p>",
	inlineImageUrl: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
	attachments: [
		{
			name: "Brilliant-Minds-Welcome-Guide.pdf",
			url: "https://res.cloudinary.com/demo/raw/upload/sample.pdf",
		},
	],
	ctaLabel: "View Programme Details",
	ctaUrl: buildEmailUrl("/programmes/brilliant-minds-family-hub"),
} satisfies RegistrantBroadcastEmailProps;

export default RegistrantBroadcastEmail;
