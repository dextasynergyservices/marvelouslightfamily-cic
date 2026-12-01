"use client";

import type { PageSectionContent } from "@/lib/validators/sections";
import {
	ApproachStepsEditor,
	EditorialHoverListEditor,
	ImpactCardsEditor,
	PillarWheelEditor,
	StickyDeckEditor,
} from "./EditorialCardsEditors";
import {
	AboutHeroEditor,
	ContactSplitEditor,
	CtaBannerEditor,
	HeroExpandingEditor,
	ServicesTrackEditor,
} from "./HeroAndCtaEditors";
import {
	BentoGridEditor,
	FaithFoundationEditor,
	FaqSplitEditor,
	FounderStoryEditor,
	PartnersStripEditor,
	RichTextBlockEditor,
	SafeguardingEditor,
	TeamGridEditor,
} from "./InnerContentEditors";

export interface SectionEditorRouterProps {
	content: PageSectionContent;
	onChange: (next: PageSectionContent) => void;
}

/**
 * Routes any validated `PageSectionContent` union variant to its dedicated typed editor panel.
 */
export function SectionEditorRouter({ content, onChange }: SectionEditorRouterProps) {
	switch (content.sectionType) {
		case "hero_expanding":
			return <HeroExpandingEditor data={content} onChange={onChange} />;
		case "about_hero":
			return <AboutHeroEditor data={content} onChange={onChange} />;
		case "cta_banner":
			return <CtaBannerEditor data={content} onChange={onChange} />;
		case "contact_split":
			return <ContactSplitEditor data={content} onChange={onChange} />;
		case "services_track":
			return <ServicesTrackEditor data={content} onChange={onChange} />;
		case "editorial_hover_list":
			return <EditorialHoverListEditor data={content} onChange={onChange} />;
		case "pillar_wheel":
			return <PillarWheelEditor data={content} onChange={onChange} />;
		case "sticky_deck":
			return <StickyDeckEditor data={content} onChange={onChange} />;
		case "approach_steps":
			return <ApproachStepsEditor data={content} onChange={onChange} />;
		case "impact_cards":
			return <ImpactCardsEditor data={content} onChange={onChange} />;
		case "bento_grid":
			return <BentoGridEditor data={content} onChange={onChange} />;
		case "team_grid":
			return <TeamGridEditor data={content} onChange={onChange} />;
		case "safeguarding_block":
			return <SafeguardingEditor data={content} onChange={onChange} />;
		case "faith_foundation":
			return <FaithFoundationEditor data={content} onChange={onChange} />;
		case "partners_strip":
			return <PartnersStripEditor data={content} onChange={onChange} />;
		case "founder_story":
			return <FounderStoryEditor data={content} onChange={onChange} />;
		case "faq_split":
			return <FaqSplitEditor data={content} onChange={onChange} />;
		case "rich_text_block":
			return <RichTextBlockEditor data={content} onChange={onChange} />;
	}
}
