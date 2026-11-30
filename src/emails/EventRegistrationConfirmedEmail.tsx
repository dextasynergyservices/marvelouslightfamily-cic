import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { AnswersSummaryBlock, type SubmittedAnswerItem } from "./components/AnswersSummaryBlock";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface EventRegistrationConfirmedEmailProps {
	recipientName: string;
	eventTitle: string;
	eventDateLabel: string;
	eventLocation: string;
	referenceCode: string;
	eventUrl: string;
	answers?: SubmittedAnswerItem[];
	appUrl?: string;
}

export function EventRegistrationConfirmedEmail({
	recipientName,
	eventTitle,
	eventDateLabel,
	eventLocation,
	referenceCode,
	eventUrl,
	answers,
	appUrl,
}: EventRegistrationConfirmedEmailProps) {
	return (
		<EmailLayout
			previewText={`Your place is confirmed for ${eventTitle}`}
			badgeLabel="Event Registration Confirmed"
			heading="We Look Forward to Welcoming Your Family"
			subtitle={eventTitle}
			accentColor="#13a5b8"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>Dear {recipientName},</Text>
			<Text style={emailStyles.paragraph}>
				Thank you for registering with Marvellous Light Family CIC. Your place for{" "}
				<strong>{eventTitle}</strong> is confirmed.
			</Text>

			<Section style={emailStyles.detailsBox}>
				<Text style={emailStyles.detailsTitle}>Event Details</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Reference:</strong> {referenceCode}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Date &amp; Time:</strong> {eventDateLabel}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Venue:</strong> {eventLocation}
				</Text>
			</Section>

			<AnswersSummaryBlock answers={answers} />

			<Text style={emailStyles.mutedText}>
				A calendar invite (<code>.ics</code>) is attached to this email so you can add the session
				straight to your calendar.
			</Text>

			<Button href={eventUrl} style={emailStyles.primaryButton}>
				View Event Details
			</Button>

			<Text style={{ ...emailStyles.mutedText, marginTop: "18px" }}>
				If your family&apos;s plans change or your child has any additional sensory or accessibility
				preferences we should prepare for, please call us on <strong>07574 321897</strong> or reply
				to this email.
			</Text>
		</EmailLayout>
	);
}

EventRegistrationConfirmedEmail.PreviewProps = {
	recipientName: "Sarah Johnson",
	eventTitle: "Inclusive Sensory & Creative Family Session",
	eventDateLabel: "Saturday, 18 April 2026 • 10:30 AM – 12:30 PM",
	eventLocation: "Kingstanding Methodist Church Centre, 371 Kings Rd, Birmingham B44 0TF",
	referenceCode: "EVT-849201",
	eventUrl: buildEmailUrl("/events/inclusive-sensory-family-session"),
	answers: [
		{ label: "Child Age", value: "8 years old" },
		{ label: "Sensory Preferences", value: "Quiet corner preferred, enjoys kinetic sand" },
	],
} satisfies EventRegistrationConfirmedEmailProps;

export default EventRegistrationConfirmedEmail;
