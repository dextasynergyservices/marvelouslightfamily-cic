import { FaqSplitSection } from "@/components/home/FaqSplitSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import type { RenderablePageSection } from "@/components/home/HomeSectionsRenderer";
import { pageSectionContentSchema } from "@/lib/validators/sections";
import { AboutHeroSection } from "./AboutHeroSection";
import { BentoGridSection } from "./BentoGridSection";
import { FaithFoundationSection } from "./FaithFoundationSection";
import { FounderStorySection } from "./FounderStorySection";
import { PartnersStripSection } from "./PartnersStripSection";
import { RichTextBlockSection } from "./RichTextBlockSection";
import { SafeguardingSection } from "./SafeguardingSection";
import { TeamGridSection } from "./TeamGridSection";

/**
 * Validates and renders Admin-configured inner/legal/about `page_sections` cleanly
 * while respecting `isVisible` flags and safely skipping unknown/malformed payloads.
 */
export function AboutSectionsRenderer({ sections }: { sections: RenderablePageSection[] }) {
	const firstVisible = sections.find((section) => section.isVisible);
	const startsWithHero = firstVisible?.sectionType === "about_hero";

	return (
		<div className={startsWithHero ? "space-y-2 pt-3 sm:pt-4" : "space-y-2 pt-20 sm:pt-24"}>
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
					case "about_hero":
						return <AboutHeroSection key={section.id} data={content} />;
					case "founder_story":
						return <FounderStorySection key={section.id} data={content} />;
					case "bento_grid":
						return <BentoGridSection key={section.id} data={content} />;
					case "team_grid":
						return <TeamGridSection key={section.id} data={content} />;
					case "safeguarding_block":
						return <SafeguardingSection key={section.id} data={content} />;
					case "faith_foundation":
						return <FaithFoundationSection key={section.id} data={content} />;
					case "partners_strip":
						return <PartnersStripSection key={section.id} data={content} />;
					case "rich_text_block":
						return <RichTextBlockSection key={section.id} data={content} />;
					case "faq_split":
						return <FaqSplitSection key={section.id} data={content} />;
					case "cta_banner":
						return <FinalCtaSection key={section.id} data={content} />;
					default:
						return null;
				}
			})}
		</div>
	);
}
