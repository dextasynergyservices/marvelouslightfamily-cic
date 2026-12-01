import {
	Body,
	Container,
	Font,
	Head,
	Heading,
	Hr,
	Html,
	Img,
	Link,
	Preview,
	Section,
	Text,
} from "react-email";
import { buildEmailUrl, getEmailAppUrl } from "@/lib/email/url";

export interface EmailLayoutProps {
	previewText: string;
	badgeLabel?: string;
	heading: string;
	subtitle?: string;
	accentColor?: string;
	appUrl?: string;
	children: React.ReactNode;
}

export function EmailLayout({
	previewText,
	badgeLabel = "Marvellous Light Family CIC",
	heading,
	subtitle,
	accentColor = "#13a5b8",
	appUrl,
	children,
}: EmailLayoutProps) {
	const cleanBaseUrl = getEmailAppUrl(appUrl);
	const logoUrl = buildEmailUrl("/images/logo-white.png", appUrl);
	const safeguardingUrl = buildEmailUrl("/safeguarding", appUrl);
	const privacyUrl = buildEmailUrl("/privacy", appUrl);

	return (
		<Html lang="en">
			<Head>
				<Font fontFamily="Manrope" fallbackFontFamily="Arial" fontWeight={400} fontStyle="normal" />
			</Head>
			<Preview>{previewText}</Preview>
			<Body style={styles.body}>
				<Container style={styles.wrapper}>
					<Section style={styles.headerBanner}>
						<Link href={cleanBaseUrl} style={styles.logoLink}>
							<Img
								src={logoUrl}
								alt="Marvellous Light Family CIC"
								width="168"
								style={styles.brandLogo}
							/>
						</Link>
						<Text style={styles.brandWordmark}>MARVELLOUS LIGHT FAMILY CIC</Text>
						<Text style={styles.badgePill}>{badgeLabel}</Text>
						<Heading as="h1" style={styles.headerTitle}>
							{heading}
						</Heading>
						{subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
					</Section>

					<Section
						style={{
							...styles.accentStripe,
							backgroundColor: accentColor,
						}}
					/>

					<Section style={styles.cardBody}>{children}</Section>

					<Hr style={styles.divider} />

					<Section style={styles.footer}>
						<Text style={styles.footerOrg}>
							Marvellous Light Family CIC — Supporting SEND Children &amp; Families
						</Text>
						<Text style={styles.footerAddress}>
							Kingstanding Methodist Church Centre, 371 Kings Rd, Kingstanding, Birmingham B44 0TF
						</Text>
						<Text style={styles.footerContact}>
							Tel: 07574 321897 &bull; Email: marvellouslightfamilycic@gmail.com
						</Text>
						<Text style={styles.footerLinks}>
							<Link href={safeguardingUrl} style={styles.footerLink}>
								Safeguarding Policy
							</Link>
							{"  •  "}
							<Link href={privacyUrl} style={styles.footerLink}>
								Privacy Notice
							</Link>
							{"  •  "}
							<Link href={cleanBaseUrl} style={styles.footerLink}>
								Visit Website
							</Link>
						</Text>
					</Section>
				</Container>
			</Body>
		</Html>
	);
}

export const emailStyles = {
	paragraph: {
		margin: "0 0 14px",
		fontSize: "15px",
		lineHeight: "24px",
		color: "#1e293b",
	} satisfies React.CSSProperties,
	mutedText: {
		margin: "0 0 12px",
		fontSize: "13px",
		lineHeight: "20px",
		color: "#475569",
	} satisfies React.CSSProperties,
	detailsBox: {
		backgroundColor: "#f4fbfd",
		border: "1px solid #ccebf0",
		borderRadius: "12px",
		padding: "16px 18px",
		margin: "18px 0",
	} satisfies React.CSSProperties,
	detailsTitle: {
		margin: "0 0 10px",
		fontSize: "13px",
		fontWeight: 700,
		letterSpacing: "0.06em",
		textTransform: "uppercase",
		color: "#77498a",
	} satisfies React.CSSProperties,
	detailRow: {
		margin: "0 0 6px",
		fontSize: "14px",
		lineHeight: "21px",
		color: "#000000",
	} satisfies React.CSSProperties,
	primaryButton: {
		display: "inline-block",
		backgroundColor: "#13a5b8",
		color: "#ffffff",
		fontSize: "14px",
		fontWeight: 700,
		textDecoration: "none",
		borderRadius: "9999px",
		padding: "12px 24px",
		margin: "10px 0 6px",
	} satisfies React.CSSProperties,
	navyButton: {
		display: "inline-block",
		backgroundColor: "#77498a",
		color: "#ffffff",
		fontSize: "14px",
		fontWeight: 700,
		textDecoration: "none",
		borderRadius: "9999px",
		padding: "12px 24px",
		margin: "10px 0 6px",
	} satisfies React.CSSProperties,
	highlightBanner: {
		backgroundColor: "#fef6e4",
		border: "1px solid #ee9f0b",
		borderRadius: "12px",
		padding: "14px 16px",
		margin: "16px 0",
	} satisfies React.CSSProperties,
};

const styles = {
	body: {
		backgroundColor: "#f4fbfd",
		margin: "0",
		padding: "28px 12px",
		fontFamily: "Manrope, Arial, Helvetica, sans-serif",
	} satisfies React.CSSProperties,
	wrapper: {
		maxWidth: "600px",
		margin: "0 auto",
		backgroundColor: "#ffffff",
		borderRadius: "20px",
		overflow: "hidden",
		border: "1px solid #e2e8f0",
	} satisfies React.CSSProperties,
	headerBanner: {
		backgroundColor: "#77498a",
		padding: "28px 32px 24px",
		color: "#ffffff",
	} satisfies React.CSSProperties,
	logoLink: {
		display: "inline-block",
		margin: "0 0 14px",
		textDecoration: "none",
	} satisfies React.CSSProperties,
	brandLogo: {
		display: "block",
		width: "168px",
		maxWidth: "100%",
		height: "auto",
	} satisfies React.CSSProperties,
	brandWordmark: {
		margin: "0 0 10px",
		fontSize: "11px",
		fontWeight: 700,
		letterSpacing: "0.14em",
		color: "#e2f5f8",
	} satisfies React.CSSProperties,
	badgePill: {
		display: "inline-block",
		margin: "0 0 12px",
		padding: "4px 12px",
		borderRadius: "9999px",
		backgroundColor: "rgba(255, 255, 255, 0.16)",
		color: "#ee9f0b",
		fontSize: "12px",
		fontWeight: 700,
	} satisfies React.CSSProperties,
	headerTitle: {
		margin: "0",
		fontSize: "24px",
		lineHeight: "30px",
		fontWeight: 800,
		color: "#ffffff",
	} satisfies React.CSSProperties,
	headerSubtitle: {
		margin: "8px 0 0",
		fontSize: "14px",
		lineHeight: "20px",
		color: "#e2f5f8",
	} satisfies React.CSSProperties,
	accentStripe: {
		height: "5px",
		width: "100%",
	} satisfies React.CSSProperties,
	cardBody: {
		padding: "28px 32px 18px",
	} satisfies React.CSSProperties,
	divider: {
		borderColor: "#e2e8f0",
		margin: "6px 32px 0",
	} satisfies React.CSSProperties,
	footer: {
		padding: "20px 32px 28px",
		backgroundColor: "#f9fdfe",
	} satisfies React.CSSProperties,
	footerOrg: {
		margin: "0 0 6px",
		fontSize: "13px",
		fontWeight: 700,
		color: "#77498a",
	} satisfies React.CSSProperties,
	footerAddress: {
		margin: "0 0 4px",
		fontSize: "12px",
		lineHeight: "18px",
		color: "#475569",
	} satisfies React.CSSProperties,
	footerContact: {
		margin: "0 0 10px",
		fontSize: "12px",
		lineHeight: "18px",
		color: "#475569",
	} satisfies React.CSSProperties,
	footerLinks: {
		margin: "0",
		fontSize: "12px",
		color: "#13a5b8",
	} satisfies React.CSSProperties,
	footerLink: {
		color: "#13a5b8",
		fontWeight: 600,
		textDecoration: "underline",
	} satisfies React.CSSProperties,
};
