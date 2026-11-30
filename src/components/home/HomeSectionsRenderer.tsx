import { pageSectionContentSchema } from "@/lib/validators/sections";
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
}

/**
 * Validates each ordered CMS section payload against `pageSectionContentSchema`
 * and renders the corresponding modular Home component, safely skipping invisible
 * or malformed sections without breaking the page.
 */
export function HomeSectionsRenderer({ sections, services }: HomeSectionsRendererProps) {
	return (
		<>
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
						return <HeroExpandingSection key={section.id} data={content} />;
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
