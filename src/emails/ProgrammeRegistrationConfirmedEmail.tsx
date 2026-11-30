import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { AnswersSummaryBlock, type SubmittedAnswerItem } from "./components/AnswersSummaryBlock";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface ProgrammeRegistrationConfirmedEmailProps {
	recipientName: string;
	programmeTitle: string;
	scheduleLabel: string;
	ageGroupLabel: string;
	venueLabel: string;
	referenceCode: string;
	programmeUrl: string;
	answers?: SubmittedAnswerItem[];
	appUrl?: string;
}

export function ProgrammeRegistrationConfirmedEmail({
	recipientName,
	programmeTitle,
	scheduleLabel,
	ageGroupLabel,
	venueLabel,
	referenceCode,
	programmeUrl,
	answers,
	appUrl,
}: ProgrammeRegistrationConfirmedEmailProps) {
	return (
		<EmailLayout
			previewText={`Programme place confirmed: ${programmeTitle}`}
			badgeLabel="Programme Registration Confirmed"
			heading={`Welcome to ${programmeTitle}`}
			subtitle="Non-clinical, warm community support for SEND children & families"
			accentColor="#008088"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>Dear {recipientName},</Text>
			<Text style={emailStyles.paragraph}>
				We are delighted to confirm your family&apos;s registration for{" "}
				<strong>{programmeTitle}</strong>.
			</Text>

			<Section style={emailStyles.detailsBox}>
				<Text style={emailStyles.detailsTitle}>Programme Schedule &amp; Venue</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Reference:</strong> {referenceCode}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Sessions:</strong> {scheduleLabel}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Age Group:</strong> {ageGroupLabel}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Location:</strong> {venueLabel}
				</Text>
			</Section>

			<AnswersSummaryBlock answers={answers} />

			<Button href={programmeUrl} style={emailStyles.primaryButton}>
				View Programme Guide
			</Button>

			<Text style={{ ...emailStyles.mutedText, marginTop: "18px" }}>
				If you would like to speak with our coordinator before your first session, please call{" "}
				<strong>07574 321897</strong>.
			</Text>
		</EmailLayout>
	);
}

ProgrammeRegistrationConfirmedEmail.PreviewProps = {
	recipientName: "Amina Patel",
	programmeTitle: "Brilliant Minds Family Hub",
	scheduleLabel: "Thursdays & Fridays, 4:00 PM – 6:00 PM",
	ageGroupLabel: "Ages 6–12",
	venueLabel:
		"Kingstanding Methodist Church Centre, 371 Kings Rd, Kingstanding, Birmingham B44 0TF",
	referenceCode: "PRG-310924",
	programmeUrl: buildEmailUrl("/programmes/brilliant-minds-family-hub"),
	answers: [
		{ label: "Child Name", value: "Zayd Patel" },
		{ label: "Preferred Day", value: "Thursdays" },
	],
} satisfies ProgrammeRegistrationConfirmedEmailProps;

export default ProgrammeRegistrationConfirmedEmail;
