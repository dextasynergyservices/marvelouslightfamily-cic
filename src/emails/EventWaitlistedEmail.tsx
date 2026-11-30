import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface EventWaitlistedEmailProps {
	recipientName: string;
	eventTitle: string;
	eventDateLabel: string;
	eventLocation: string;
	referenceCode: string;
	waitlistPosition?: number;
	eventUrl: string;
	appUrl?: string;
}

export function EventWaitlistedEmail({
	recipientName,
	eventTitle,
	eventDateLabel,
	eventLocation,
	referenceCode,
	waitlistPosition,
	eventUrl,
	appUrl,
}: EventWaitlistedEmailProps) {
	return (
		<EmailLayout
			previewText={`You are on the waitlist for ${eventTitle}`}
			badgeLabel="Event Waitlist"
			heading="You Have Been Added to the Waitlist"
			subtitle={eventTitle}
			accentColor="#ee9f0b"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>Dear {recipientName},</Text>
			<Text style={emailStyles.paragraph}>
				Thank you for your interest in <strong>{eventTitle}</strong>. All current spaces for this
				session are filled, so we have placed your registration on our priority waitlist.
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
				<Text style={emailStyles.detailsTitle}>Session Summary</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Date &amp; Time:</strong> {eventDateLabel}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Venue:</strong> {eventLocation}
				</Text>
			</Section>

			<Text style={emailStyles.paragraph}>
				If a space opens up, a member of the Marvellous Light Family CIC team will contact you
				straight away by email or phone.
			</Text>

			<Button href={eventUrl} style={emailStyles.navyButton}>
				View Upcoming Events
			</Button>
		</EmailLayout>
	);
}

EventWaitlistedEmail.PreviewProps = {
	recipientName: "David Okafor",
	eventTitle: "Parent & Carer SEND Support Workshop",
	eventDateLabel: "Wednesday, 29 April 2026 • 6:00 PM – 7:30 PM",
	eventLocation: "Kingstanding Methodist Church Centre, 371 Kings Rd, Birmingham B44 0TF",
	referenceCode: "EVT-WAIT-104",
	waitlistPosition: 2,
	eventUrl: buildEmailUrl("/events"),
} satisfies EventWaitlistedEmailProps;

export default EventWaitlistedEmail;
