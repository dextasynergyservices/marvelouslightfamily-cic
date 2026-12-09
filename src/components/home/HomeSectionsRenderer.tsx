import { ArrowUpRight } from "lucide-react";
import { DEFAULT_HIRING_LABEL, WORK_WITH_US_HREF } from "@/lib/send-vacancy";
import { pageSectionContentSchema, servicesTrackSchema } from "@/lib/validators/sections";
import { ChildCentredApproachSection } from "./ChildCentredApproachSection";
import { CommunityImpactSection } from "./CommunityImpactSection";
import { FaqSplitSection } from "./FaqSplitSection";
import { FeaturedDeckSection } from "./FeaturedDeckSection";
import { FinalCtaSection } from "./FinalCtaSection";
import { HeroExpandingSection } from "./HeroExpandingSection";
import { PillarsValuesSection } from "./PillarsValuesSection";
import { type HomeServiceCardItem, ServicesTrackSection } from "./ServicesTrackSection";
import { WhoWeSupportSection } from "./WhoWeSupportSection";

export interface RenderablePageSection {
	id: string;
	sectionKey: string;
	sectionType: string;
	isVisible: boolean;
	publishedContentJson: Record<string, unknown>;
}

export interface HomeSectionsRendererProps {
	sections: RenderablePageSection[];
	services: HomeServiceCardItem[];
	isHome?: boolean;
}

/**
 * Validates each ordered CMS section payload against `pageSectionContentSchema`
 * and renders the corresponding modular Home component, safely skipping invisible
 * or malformed sections without breaking the page.
 */
export function HomeSectionsRenderer({
	sections,
	services,
	isHome = true,
}: HomeSectionsRendererProps) {
	const track = sections.find((section) => section.sectionType === "services_track");
	const settings = servicesTrackSchema.safeParse(track?.publishedContentJson).data;
	const showHiring =
		isHome && services.some((service) => service.hiring) && settings?.showHiringLink !== false;
	const hiringLink = showHiring ? (
		<a
			href={WORK_WITH_US_HREF}
			className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-brand-navy/20 bg-white px-4 py-2 text-sm font-semibold text-brand-navy shadow-sm hover:underline focus-visible:outline-2"
		>
			{settings?.hiringLabel ?? DEFAULT_HIRING_LABEL}
			<ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
		</a>
	) : null;
	const hero = sections.find(
		(section) =>
			section.isVisible &&
			section.sectionType === "hero_expanding" &&
			pageSectionContentSchema.safeParse(section.publishedContentJson).success,
	);
	return (
		<>
			{!hero && hiringLink && <div className="px-5 pt-28 text-center">{hiringLink}</div>}
			{sections.map((section) => {
				if (!section.isVisible) {
					return null;
				}

				const parsed = pageSectionContentSchema.safeParse(section.publishedContentJson);
				if (!parsed.success) {
					return null;
				}

				const content = parsed.data;
				switch (content.sectionType) {
					case "hero_expanding":
						return (
							<HeroExpandingSection
								key={section.id}
								data={content}
								hiringLink={section.id === hero?.id ? hiringLink : null}
							/>
						);
					case "editorial_hover_list":
						return <WhoWeSupportSection key={section.id} data={content} />;
					case "pillar_wheel":
						return <PillarsValuesSection key={section.id} data={content} />;
					case "sticky_deck":
						return <FeaturedDeckSection key={section.id} data={content} />;
					case "services_track":
						return <ServicesTrackSection key={section.id} data={content} services={services} />;
					case "approach_steps":
						return <ChildCentredApproachSection key={section.id} data={content} />;
					case "impact_cards":
						return <CommunityImpactSection key={section.id} data={content} />;
					case "faq_split":
						return <FaqSplitSection key={section.id} data={content} />;
					case "cta_banner":
						return <FinalCtaSection key={section.id} data={content} />;
					default:
						return null;
				}
			})}
		</>
	);
}
