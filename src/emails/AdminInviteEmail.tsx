import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface AdminInviteEmailProps {
	recipientEmail: string;
	invitedByName: string;
	role: "admin" | "editor";
	inviteUrl: string;
	expiresInLabel?: string;
	appUrl?: string;
}

export function AdminInviteEmail({
	recipientEmail,
	invitedByName,
	role,
	inviteUrl,
	expiresInLabel = "48 hours",
	appUrl,
}: AdminInviteEmailProps) {
	const roleDisplay = role === "admin" ? "Administrator" : "Content Editor";

	return (
		<EmailLayout
			previewText={`You have been invited as ${roleDisplay} at Marvellous Light Family CIC`}
			badgeLabel="Staff Invitation"
			heading="You Are Invited to the Admin Portal"
			subtitle={`Assigned Role: ${roleDisplay}`}
			accentColor="#77498a"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>Hello,</Text>
			<Text style={emailStyles.paragraph}>
				<strong>{invitedByName}</strong> has invited you (<strong>{recipientEmail}</strong>) to join
				the <strong>Marvellous Light Family CIC</strong> staff website portal as{" "}
				{role === "admin" ? "an" : "a"} <strong>{roleDisplay}</strong>.
			</Text>

			<Section style={emailStyles.detailsBox}>
				<Text style={emailStyles.detailsTitle}>What Your {roleDisplay} Role Includes</Text>
				<Text style={{ ...emailStyles.detailRow, marginBottom: "0" }}>
					{role === "admin"
						? "Full access to manage website pages, services, blog articles, programmes, events, dynamic registration forms, registrant emails, site settings, and team invitations."
						: "Access to create and update website pages, services, blog articles, programmes, events, and view submissions."}
				</Text>
			</Section>

			<Button href={inviteUrl} style={emailStyles.primaryButton}>
				Accept Invitation &amp; Set Password
			</Button>

			<Text style={{ ...emailStyles.mutedText, marginTop: "18px" }}>
				This secure single-use invitation link expires in <strong>{expiresInLabel}</strong>. If you
				were not expecting this invitation, you can safely ignore this email.
			</Text>
		</EmailLayout>
	);
}

AdminInviteEmail.PreviewProps = {
	recipientEmail: "coordinator@marvellouslightfamily.org.uk",
	invitedByName: "Grace Adeyemi",
	role: "editor",
	inviteUrl: buildEmailUrl("/admin/invite/sample-invite-token-123"),
	expiresInLabel: "48 hours",
} satisfies AdminInviteEmailProps;

export default AdminInviteEmail;
