import type { PageSectionContent } from "@/lib/validators/sections";

export type SectionCategory = "Home Experience" | "Story & Editorial" | "Conversion & Utility";

export interface SectionCatalogItem {
	sectionType: PageSectionContent["sectionType"];
	label: string;
	category: SectionCategory;
	description: string;
	createDefaultContent: () => PageSectionContent;
}

export const SECTION_CATALOG: SectionCatalogItem[] = [
	{
		sectionType: "hero_expanding",
		label: "Expanding Hero",
		category: "Home Experience",
		description: "Main hero headline, highlight badge, expandable media frame, and trust bar.",
		createDefaultContent: () => ({
			sectionType: "hero_expanding",
			headline: "Where neurodivergent children & families truly belong",
			accentPhrase: "truly belong",
			subcopy:
				"Safe, sensory-friendly sessions in Birmingham where every child is welcomed without needing a diagnosis.",
			primaryCta: { label: "Explore Programmes", href: "/programmes" },
			highlightBadge: {
				label: "Weekly Sessions",
				value: "Thu & Fri",
				caption: "Kingstanding Family Hub",
			},
			media: {
				url: "/images/hero-community.jpg",
				alt: "Families enjoying sensory creative play together",
				kind: "image",
			},
			trustBarLabel: "Supported by",
			trustPartners: [
				{ name: "The National Lottery Community Fund", badgeText: "Funded" },
				{ name: "Birmingham Families Network" },
			],
		}),
	},
	{
		sectionType: "editorial_hover_list",
		label: "Who We Support List",
		category: "Home Experience",
		description: "Numbered editorial rows with pop-out summary cards and highlight pills.",
		createDefaultContent: () => ({
			sectionType: "editorial_hover_list",
			eyebrow: "Who We Support",
			rows: [
				{
					indexLabel: "01",
					title: "Neurodivergent Children",
					cardTitle: "Safe Sensory Play & Belonging",
					description:
						"Welcoming children aged 6–12 with autism, ADHD, sensory needs, or awaiting assessment.",
					highlights: ["No Diagnosis Needed", "Ages 6–12", "Low-Demand Spaces"],
					footerBadge: "Child-Centred",
					href: "/services",
				},
			],
		}),
	},
	{
		sectionType: "pillar_wheel",
		label: "5 Pillars & Values Wheel",
		category: "Home Experience",
		description: "Connect, Create, Learn, Grow, Thrive interactive showcase.",
		createDefaultContent: () => ({
			sectionType: "pillar_wheel",
			heading: "Our Five Pillars",
			pillars: [
				{
					title: "Connect",
					tag: "Community",
					description: "Building trusted friendships where families are understood.",
				},
				{
					title: "Create",
					tag: "Expression",
					description: "Hands-on sensory art and calm creative exploration.",
				},
			],
		}),
	},
	{
		sectionType: "sticky_deck",
		label: "Featured Programmes Deck",
		category: "Home Experience",
		description: "Stacking showcase cards linking to key programmes or events.",
		createDefaultContent: () => ({
			sectionType: "sticky_deck",
			eyebrow: "Featured Initiatives",
			cards: [
				{
					title: "Brilliant Minds Family Hub",
					eyebrow: "Thursdays & Fridays",
					description: "Our signature weekly sessions for children and parent carers.",
					href: "/programmes/brilliant-minds-family-hub",
					badgeText: "Free Entry",
				},
			],
		}),
	},
	{
		sectionType: "services_track",
		label: "Services Horizontal Track",
		category: "Home Experience",
		description: "Dynamic carousel automatically populated from published Services.",
		createDefaultContent: () => ({
			sectionType: "services_track",
			eyebrow: "Our Services",
			subtitle: "Tailored activities designed around sensory comfort, creativity, and joy.",
			cta: { label: "View All Services", href: "/services" },
		}),
	},
	{
		sectionType: "approach_steps",
		label: "3-Step Child-Centred Approach",
		category: "Home Experience",
		description: "Dark charcoal spotlight card with guiding quote and numbered steps.",
		createDefaultContent: () => ({
			sectionType: "approach_steps",
			heading: "Our Child-Centred Approach",
			guidingQuote: "Every child deserves environments adapted to their strengths.",
			steps: [
				{
					stepLabel: "Step 1",
					title: "Warm Welcome",
					description: "Pre-visit guides and calm transitions help reduce anxiety.",
				},
			],
		}),
	},
	{
		sectionType: "impact_cards",
		label: "Community Impact Quotes",
		category: "Home Experience",
		description: "Family testimonials and community impact highlights.",
		createDefaultContent: () => ({
			sectionType: "impact_cards",
			headline: "Trusted by families across Birmingham",
			accentPhrase: "Birmingham",
			cards: [
				{
					quote: "My son walked in nervous and left asking when we could come back.",
					attribution: "Parent Carer, Kingstanding",
					tag: "Family Voice",
				},
			],
		}),
	},
	{
		sectionType: "about_hero",
		label: "About Split Hero",
		category: "Story & Editorial",
		description: "Editorial hero banner with headline, CTA, and feature photograph.",
		createDefaultContent: () => ({
			sectionType: "about_hero",
			headline: "Rooted in empathy, built with Birmingham families",
			accentPhrase: "Birmingham families",
			subtitle:
				"A Community Interest Company creating safe, joyful spaces for neurodivergent children and their carers.",
			primaryCta: { label: "Meet Our Programmes", href: "/programmes" },
			imageUrl: "/images/hero-community.jpg",
			imageAlt: "Families gathering at Marvellous Light Family CIC",
		}),
	},
	{
		sectionType: "founder_story",
		label: "Founder Story & Credentials",
		category: "Story & Editorial",
		description: "Story chapters paired with founder portrait card and credential badges.",
		createDefaultContent: () => ({
			sectionType: "founder_story",
			heading: "Our Story",
			storyBlocks: [
				{
					heading: "Why Marvellous Light began",
					paragraphs: [
						"Born from lived parenting experience and a determination to build spaces where families never have to apologise for their child being themselves.",
					],
				},
			],
			founderName: "Founder & Director",
			founderRole: "Marvellous Light Family CIC",
			portraitUrl: "/images/founder-portrait.jpg",
			portraitAlt: "Portrait of Marvellous Light Family CIC founder",
			credentialsLabel: "Experience & Governance",
			credentials: ["Lived SEND Parent Advocacy", "Community Interest Company"],
		}),
	},
	{
		sectionType: "bento_grid",
		label: "Bento Cards Grid",
		category: "Story & Editorial",
		description: "Clean 3-column Bento cards with badges and optional bullet points.",
		createDefaultContent: () => ({
			sectionType: "bento_grid",
			eyebrow: "What Guides Us",
			heading: "Carefully designed for every family",
			accentPhrase: "every family",
			cards: [
				{
					title: "Sensory Safety",
					description: "Predictable routines, quiet zones, and visual schedules.",
					badge: "Core Principle",
					bullets: ["Ear defenders available", "Step-free access"],
				},
			],
		}),
	},
	{
		sectionType: "team_grid",
		label: "Team Portrait Discs",
		category: "Story & Editorial",
		description: "Team member portraits, roles, and short bios.",
		createDefaultContent: () => ({
			sectionType: "team_grid",
			eyebrow: "Our Team",
			heading: "People who care deeply",
			subtitle: "Dedicated facilitators and family advocates.",
			members: [
				{
					name: "Team Member",
					role: "Lead Family Facilitator",
					bio: "Supporting children and parents with patience and warmth.",
				},
			],
		}),
	},
	{
		sectionType: "safeguarding_block",
		label: "Safeguarding Commitments",
		category: "Story & Editorial",
		description: "Clear safeguarding promise panel linking to policy details.",
		createDefaultContent: () => ({
			sectionType: "safeguarding_block",
			eyebrow: "Safeguarding First",
			heading: "Your child's safety comes first in every room",
			summary: "All facilitators hold enhanced DBS clearance and annual safeguarding training.",
			commitments: [
				"Enhanced DBS checked staff and volunteers",
				"Designated Safeguarding Lead on site",
			],
			policyHref: "/safeguarding",
		}),
	},
	{
		sectionType: "faith_foundation",
		label: "Faith-Informed Foundation",
		category: "Story & Editorial",
		description: "Highlights our open-to-all ethos alongside our guiding scripture.",
		createDefaultContent: () => ({
			sectionType: "faith_foundation",
			eyebrow: "Our Heart",
			heading: "Faith-inspired compassion, open to all",
			scriptureReference: "1 Peter 2:9",
			body: "Guided by compassion and dignity, our community welcomes families of every faith and none.",
			inclusivityNote: "Open to families of all faiths, backgrounds, and beliefs.",
		}),
	},
	{
		sectionType: "partners_strip",
		label: "Partners & Funders Strip",
		category: "Story & Editorial",
		description: "Recognizes funders including The National Lottery Community Fund.",
		createDefaultContent: () => ({
			sectionType: "partners_strip",
			heading: "Backed by community partners",
			description: "Grateful for partners helping keep our sessions welcoming and accessible.",
			partners: [
				{
					name: "The National Lottery Community Fund",
					role: "Grant Funder",
				},
			],
		}),
	},
	{
		sectionType: "rich_text_block",
		label: "Rich Text Editorial Block",
		category: "Story & Editorial",
		description: "TipTap-formatted policy, guide, or custom editorial copy.",
		createDefaultContent: () => ({
			sectionType: "rich_text_block",
			eyebrow: "Information",
			heading: "Section Heading",
			accentPhrase: "Heading",
			sanitizedHtml:
				"<p>Write clear, family-friendly guidance here using headings, lists, and highlights.</p>",
		}),
	},
	{
		sectionType: "contact_split",
		label: "Contact Hero Intro",
		category: "Conversion & Utility",
		description: "Left column header copy used on the split Contact page.",
		createDefaultContent: () => ({
			sectionType: "contact_split",
			badgeText: "Get In Touch",
			headline: "We are here to welcome your family",
			accentPhrase: "welcome your family",
			intro:
				"Ask about upcoming sessions, sensory accommodations, or volunteering with our Birmingham hub.",
			invitationQuote: "No question is too small — message us whenever you are ready.",
		}),
	},
	{
		sectionType: "faq_split",
		label: "Frequently Asked Questions",
		category: "Conversion & Utility",
		description: "Asymmetric FAQ accordion resolving common parent/carer questions.",
		createDefaultContent: () => ({
			sectionType: "faq_split",
			heading: "Frequently Asked Questions",
			items: [
				{
					question: "Does my child need a formal diagnosis to attend?",
					answer:
						"No. Children with or without a formal diagnosis are always welcome at our sessions.",
				},
			],
		}),
	},
	{
		sectionType: "cta_banner",
		label: "Final CTA Banner",
		category: "Conversion & Utility",
		description: "Warm closing banner situated above the Cloud Wave footer.",
		createDefaultContent: () => ({
			sectionType: "cta_banner",
			headline: "Ready to join a welcoming session?",
			accentPhrase: "welcoming session",
			subtitle: "Explore our weekly hub days and free family workshops in Kingstanding.",
			primaryCta: { label: "View Upcoming Events", href: "/events" },
		}),
	},
];

export function getSectionMeta(sectionType: string): SectionCatalogItem | undefined {
	return SECTION_CATALOG.find((item) => item.sectionType === sectionType);
}

export function createUniqueSectionKey(
	sectionType: string,
	existingKeys: Iterable<string>,
): string {
	const existing = new Set(existingKeys);
	if (!existing.has(sectionType)) {
		return sectionType;
	}
	let index = 2;
	while (existing.has(`${sectionType}_${index}`)) {
		index += 1;
	}
	return `${sectionType}_${index}`;
}

/** Client-safe check comparing draft vs published section payloads. */
export function sectionHasUnpublishedChanges(section: {
	status: string;
	draftContentJson: Record<string, unknown>;
	publishedContentJson: Record<string, unknown>;
}): boolean {
	if (section.status === "draft") {
		return true;
	}
	return JSON.stringify(section.draftContentJson) !== JSON.stringify(section.publishedContentJson);
}
