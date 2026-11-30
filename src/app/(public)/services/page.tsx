import type { Metadata } from "next";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { ServicesBentoGridSection } from "@/components/services/ServicesBentoGridSection";
import { ServicesHeroSection } from "@/components/services/ServicesHeroSection";
import { ServicesStackSection } from "@/components/services/ServicesStackSection";
import { resolveAllPublishedServices, resolvePublishedPage } from "@/lib/queries/page-data";

export async function generateMetadata(): Promise<Metadata> {
	const page = await resolvePublishedPage("services");
	return {
		title: page?.seoTitle ?? "Our Services",
		description: page?.seoDescription ?? undefined,
	};
}

/** Public Services catalog (`/services`) rendering all 7 published services including SEND Support Staff. */
export default async function ServicesPage() {
	const services = await resolveAllPublishedServices();

	return (
		<div className="space-y-2">
			<ServicesHeroSection />
			<ServicesBentoGridSection services={services} />
			<ServicesStackSection services={services} />
			<FinalCtaSection
				data={{
					sectionType: "cta_banner",
					headline: "Need guidance finding the right support for your family?",
					accentPhrase: "right support",
					subtitle:
						"Speak with our friendly team or submit an enquiry—no formal diagnosis is required.",
					primaryCta: { label: "Get in Touch", href: "/contact" },
				}}
			/>
		</div>
	);
}
