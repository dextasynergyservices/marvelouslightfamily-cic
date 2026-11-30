import { Button, Section, Text } from "react-email";
import { buildEmailUrl } from "@/lib/email/url";
import { EmailLayout, emailStyles } from "./components/EmailLayout";

export interface ContactConfirmationEmailProps {
	recipientName: string;
	enquiryType: string;
	messageExcerpt: string;
	referenceCode: string;
	appUrl?: string;
}

export function ContactConfirmationEmail({
	recipientName,
	enquiryType,
	messageExcerpt,
	referenceCode,
	appUrl,
}: ContactConfirmationEmailProps) {
	const servicesUrl = buildEmailUrl("/services", appUrl);

	return (
		<EmailLayout
			previewText="We have received your message — Marvellous Light Family CIC"
			badgeLabel="Enquiry Received"
			heading="Thank You for Getting in Touch"
			subtitle="A member of our team will respond warmly as soon as possible"
			accentColor="#13a5b8"
			appUrl={appUrl}
		>
			<Text style={emailStyles.paragraph}>Dear {recipientName},</Text>
			<Text style={emailStyles.paragraph}>
				Thank you for contacting Marvellous Light Family CIC. We have safely received your message
				and our team aims to reply within <strong>2 working days</strong>.
			</Text>

			<Section style={emailStyles.detailsBox}>
				<Text style={emailStyles.detailsTitle}>Your Enquiry Summary</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Reference:</strong> {referenceCode}
				</Text>
				<Text style={emailStyles.detailRow}>
					<strong>Enquiry Topic:</strong> {enquiryType}
				</Text>
				<Text style={{ ...emailStyles.detailRow, marginBottom: "0" }}>
					<strong>Message:</strong> {messageExcerpt}
				</Text>
			</Section>

			<Text style={emailStyles.paragraph}>
				If your enquiry is urgent or you prefer to speak with us directly, please call{" "}
				<strong>07574 321897</strong>.
			</Text>

			<Button href={servicesUrl} style={emailStyles.primaryButton}>
				Explore Our Support Services
			</Button>
		</EmailLayout>
	);
}

ContactConfirmationEmail.PreviewProps = {
	recipientName: "Hannah Taylor",
	enquiryType: "SEND Support Staff Enquiry",
	messageExcerpt:
		"Hello, we would like to ask about non-clinical SEND support availability for our 9-year-old son in Kingstanding.",
	referenceCode: "ENQ-55210",
} satisfies ContactConfirmationEmailProps;

export default ContactConfirmationEmail;
