import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface ProgrammeWaitlistedEmailProps {
	recipientName: string;
	programmeTitle: string;
	scheduleLabel: string;
	venueLabel: string;
	referenceCode: string;
	waitlistPosition?: number;
	programmeUrl: string;
	appUrl?: string;
}

export function ProgrammeWaitlistedEmail({
	recipientName,
	programmeTitle,
	scheduleLabel,
	venueLabel,
	referenceCode,
	waitlistPosition,
	programmeUrl,
	appUrl,
}: ProgrammeWaitlistedEmailProps) {
	return (
		<EmailLayout
			previewText={`Waitlist update for ${programmeTitle}`}
			badgeLabel="Programme Waitlist"
			heading={`Waitlist Confirmation for ${programmeTitle}`}
			subtitle={scheduleLabel}
			accentColor="#8a208e"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>Dear {recipientName},</Text>
			<Text style={emailStyles.paragraph}>
				Thank you for applying to join <strong>{programmeTitle}</strong>. Current session spaces are
				at capacity to keep support ratios safe and calm for every child, so we have placed your
				family on our priority waitlist.
			</Text>

			<Section style={emailStyles.highlightBanner}>
				<Text style={{ ...emailStyles.detailRow, marginBottom: "4px" }}>
					<strong>Waitlist Reference:</strong> {referenceCode}
				</Text>
				{typeof waitlistPosition === "number" ? (
					<Text style={{ ...emailStyles.detailRow, marginBottom: "0" }}>
						<strong>Current Waitlist Position:</strong> #{waitlistPosition}
					</Text>
				) : null}
			</Section>

			<Section style={emailStyles.detailsBox}>
				<Text style={emailStyles.detailsTitle}>Programme Details</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Schedule:</strong> {scheduleLabel}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Venue:</strong> {venueLabel}
				</Text>
			</Section>

			<Text style={emailStyles.paragraph}>
				We review spaces weekly and will reach out personally as soon as a suitable place becomes
				available. You can also explore our other family sessions and local signposting resources
				anytime.
			</Text>

			<Button href={programmeUrl} style={emailStyles.navyButton}>
				Explore Programmes &amp; Services
			</Button>
		</EmailLayout>
	);
}

ProgrammeWaitlistedEmail.PreviewProps = {
	recipientName: "Claire Williams",
	programmeTitle: "Brilliant Minds Family Hub",
	scheduleLabel: "Thursdays & Fridays, 4:00 PM – 6:00 PM",
	venueLabel: "Kingstanding Methodist Church Centre, 371 Kings Rd, Birmingham B44 0TF",
	referenceCode: "PRG-WAIT-019",
	waitlistPosition: 3,
	programmeUrl: buildEmailUrl("/programmes"),
} satisfies ProgrammeWaitlistedEmailProps;

export default ProgrammeWaitlistedEmail;
