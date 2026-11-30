import type { Metadata } from "next";
import { Suspense } from "react";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { ProgrammesFilterGrid } from "@/components/resources/ProgrammesFilterGrid";
import { ResourceListingHero } from "@/components/resources/ResourceListingHero";
import { resolvePublishedPage } from "@/lib/queries/page-data";
import { resolveProgrammesListing } from "@/lib/queries/resources";

export async function generateMetadata(): Promise<Metadata> {
	const page = await resolvePublishedPage("programmes");
	return {
		title: page?.seoTitle ?? "Community Programmes & Family Hubs",
		description: page?.seoDescription ?? undefined,
	};
}

/** Top-level `/programmes` listing route highlighting Brilliant Minds Family Hub. */
export default async function ProgrammesListingPage() {
	const programmes = await resolveProgrammesListing();

	return (
		<div className="bg-smoke">
			<ResourceListingHero
				eyebrow="Weekly Community Hubs"
				headline="Ongoing Programmes & Family Hubs"
				accentPhrase="Family Hubs"
				subtitle="Structured weekly hubs designed around children aged 6–12, creative strengths and supportive community for parents and carers."
			/>

			<Suspense fallback={<div className="mx-auto min-h-[360px] max-w-[1200px] px-4 pb-16" />}>
				<ProgrammesFilterGrid initialProgrammes={programmes} />
			</Suspense>

			<FinalCtaSection
				data={{
					sectionType: "cta_banner",
					headline: "Questions before bringing your child along for the first time?",
					accentPhrase: "first time",
					subtitle:
						"Our friendly team can share a visual guide in advance or chat by phone on 07574 321897.",
					primaryCta: { label: "Get in Touch", href: "/contact" },
				}}
			/>
		</div>
	);
}
