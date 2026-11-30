import type { Metadata } from "next";
import { ContactHeroSplitSection } from "@/components/contact/ContactHeroSplitSection";
import { ContactHubBannerSection } from "@/components/contact/ContactHubBannerSection";
import { ContactVenueCardSection } from "@/components/contact/ContactVenueCardSection";
import { SEED_PAGES, SEED_SITE_SETTINGS } from "@/db/seed-data";
import { resolvePublishedPage } from "@/lib/queries/page-data";
import { getSiteSettings } from "@/lib/queries/public";
import { contactSplitSchema } from "@/lib/validators/sections";

const FALLBACK_CONTACT_PAGE = SEED_PAGES.find((page) => page.slug === "contact");

export async function generateMetadata(): Promise<Metadata> {
	const page = await resolvePublishedPage("contact");
	return {
		title: page?.seoTitle ?? "Contact Us",
		description: page?.seoDescription ?? undefined,
	};
}

/** Public Contact route (`/contact`) patterned cleanly on Roveia's `/get-started` flow. */
export default async function ContactPage() {
	const [contactPage, settingsRow] = await Promise.all([
		resolvePublishedPage("contact"),
		getSiteSettings(),
	]);

	const settings = settingsRow ?? SEED_SITE_SETTINGS;
	const heroSectionRaw =
		contactPage?.sections.find((s) => s.sectionType === "contact_split")?.publishedContentJson ??
		FALLBACK_CONTACT_PAGE?.sections[0]?.content;

	const heroParsed = contactSplitSchema.safeParse(heroSectionRaw);
	const heroData = heroParsed.success
		? heroParsed.data
		: {
				sectionType: "contact_split" as const,
				badgeText: "Families • Volunteers • Schools • Partners",
				headline: "Let's build a community where every child can thrive",
				accentPhrase: "every child",
				intro:
					"Whether you are a parent or carer looking to join a session, a school or nursery exploring SEND support staff, or a volunteer hoping to get involved, we would love to hear from you.",
				invitationQuote:
					"Together, we can create a community where every child is seen, valued, supported and given the opportunity to thrive.",
			};

	return (
		<div className="space-y-2 bg-smoke pb-2">
			<ContactHeroSplitSection
				data={heroData}
				contactPhone={settings.contactPhone}
				contactEmail={settings.contactEmail}
				venueName={settings.venueName}
				venueAddress={settings.venueAddress}
				recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
			/>

			<ContactVenueCardSection
				contactPhone={settings.contactPhone}
				contactEmail={settings.contactEmail}
				venueName={settings.venueName}
				venueAddress={settings.venueAddress}
				openingHours={settings.openingHours}
				lotteryAttributionText={settings.lotteryAttributionText}
			/>

			<ContactHubBannerSection invitationQuote={heroData.invitationQuote} />
		</div>
	);
}
