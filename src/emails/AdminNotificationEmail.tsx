import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { AnswersSummaryBlock, type SubmittedAnswerItem } from "./components/AnswersSummaryBlock";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export type AdminNotificationKind =
	| "contact_enquiry"
	| "event_registration"
	| "programme_registration";

export interface AdminNotificationEmailProps {
	kind: AdminNotificationKind;
	subjectTitle: string;
	submittedByName: string;
	submittedByEmail: string;
	submittedAtLabel: string;
	statusBadge: string;
	details?: SubmittedAnswerItem[];
	adminDashboardUrl: string;
	appUrl?: string;
}

const KIND_LABELS: Record<AdminNotificationKind, string> = {
	contact_enquiry: "New Contact Enquiry",
	event_registration: "New Event Registration",
	programme_registration: "New Programme Registration",
};

export function AdminNotificationEmail({
	kind,
	subjectTitle,
	submittedByName,
	submittedByEmail,
	submittedAtLabel,
	statusBadge,
	details,
	adminDashboardUrl,
	appUrl,
}: AdminNotificationEmailProps) {
	return (
		<EmailLayout
			previewText={`${KIND_LABELS[kind]}: ${subjectTitle}`}
			badgeLabel={KIND_LABELS[kind]}
			heading={subjectTitle}
			subtitle={`Status: ${statusBadge}`}
			accentColor="#e65376"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>
				A new submission has arrived on the Marvellous Light Family CIC website.
			</Text>

			<Section style={emailStyles.detailsBox}>
				<Text style={emailStyles.detailsTitle}>Submission Overview</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Submitted By:</strong> {submittedByName} ({submittedByEmail})
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Submitted At:</strong> {submittedAtLabel}
				</Text>
				<Text style={{ ...emailStyles.detailRow, marginBottom: "0" }}>
					<strong>Status:</strong> {statusBadge}
				</Text>
			</Section>

			<AnswersSummaryBlock title="Submission Details" answers={details} />

			<Button href={adminDashboardUrl} style={emailStyles.navyButton}>
				Open in Admin Portal
			</Button>
		</EmailLayout>
	);
}

AdminNotificationEmail.PreviewProps = {
	kind: "programme_registration",
	subjectTitle: "Brilliant Minds Family Hub — New Family Registration",
	submittedByName: "Sarah Johnson",
	submittedByEmail: "sarah.johnson@example.org",
	submittedAtLabel: "30 November 2026 at 10:15 AM GMT",
	statusBadge: "Confirmed",
	details: [
		{ label: "Child Age", value: "8 years old" },
		{ label: "Preferred Session", value: "Thursdays 4:00 PM – 6:00 PM" },
	],
	adminDashboardUrl: buildEmailUrl("/admin/programmes"),
} satisfies AdminNotificationEmailProps;

export default AdminNotificationEmail;
