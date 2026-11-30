import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface AdminPasswordResetEmailProps {
	recipientName: string;
	resetUrl: string;
	expiresInLabel?: string;
	appUrl?: string;
}

export function AdminPasswordResetEmail({
	recipientName,
	resetUrl,
	expiresInLabel = "1 hour",
	appUrl,
}: AdminPasswordResetEmailProps) {
	return (
		<EmailLayout
			previewText="Reset your Marvellous Light Family CIC staff portal password"
			badgeLabel="Account Security"
			heading="Password Reset Request"
			subtitle="Marvellous Light Family CIC Admin Portal"
			accentColor="#f8d000"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>Hello {recipientName},</Text>
			<Text style={emailStyles.paragraph}>
				We received a request to reset the password for your Marvellous Light Family CIC staff
				account. Click the button below to choose a new password.
			</Text>

			<Button href={resetUrl} style={emailStyles.navyButton}>
				Reset My Password
			</Button>

			<Section style={emailStyles.highlightBanner}>
				<Text style={{ ...emailStyles.detailRow, marginBottom: "0" }}>
					This password reset link is single-use and expires in <strong>{expiresInLabel}</strong>.
				</Text>
			</Section>

			<Text style={emailStyles.mutedText}>
				If you did not request a password reset, please ignore this message—your current password
				remains unchanged.
			</Text>
		</EmailLayout>
	);
}

AdminPasswordResetEmail.PreviewProps = {
	recipientName: "Grace Adeyemi",
	resetUrl: buildEmailUrl("/admin/login?reset=sample-token"),
	expiresInLabel: "1 hour",
} satisfies AdminPasswordResetEmailProps;

export default AdminPasswordResetEmail;
