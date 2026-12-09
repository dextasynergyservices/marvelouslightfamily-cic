import { z } from "zod";

const ctaLinkSchema = z.object({
	label: z.string().min(1),
	href: z.string().min(1),
});

const mediaItemSchema = z.object({
	url: z.string().default(""),
	alt: z.string().default(""),
	kind: z.enum(["image", "video"]).default("image"),
});

export const heroExpandingSchema = z.object({
	sectionType: z.literal("hero_expanding"),
	headline: z.string().min(1),
	accentPhrase: z.string().optional(),
	subcopy: z.string().min(1),
	primaryCta: ctaLinkSchema,
	highlightBadge: z.object({
		label: z.string().min(1),
		value: z.string().min(1),
		caption: z.string().min(1),
	}),
	media: mediaItemSchema,
	trustBarLabel: z.string().min(1),
	trustPartners: z.array(
		z.object({
			name: z.string().min(1),
			badgeText: z.string().optional(),
			logoUrl: z.string().optional(),
		}),
	),
});

export const editorialHoverListSchema = z.object({
	sectionType: z.literal("editorial_hover_list"),
	eyebrow: z.string().min(1),
	rows: z.array(
		z.object({
			indexLabel: z.string().min(1),
			title: z.string().min(1),
			cardTitle: z.string().min(1),
			description: z.string().min(1),
			highlights: z.array(z.string().min(1)),
			footerBadge: z.string().optional(),
			href: z.string().min(1),
		}),
	),
});

export const pillarWheelSchema = z.object({
	sectionType: z.literal("pillar_wheel"),
	heading: z.string().min(1),
	pillars: z.array(
		z.object({
			title: z.string().min(1),
			tag: z.string().min(1),
			description: z.string().min(1),
			imageUrl: z.string().optional(),
		}),
	),
});

export const featuredDeckSchema = z.object({
	sectionType: z.literal("sticky_deck"),
	eyebrow: z.string().min(1),
	cards: z.array(
		z.object({
			title: z.string().min(1),
			eyebrow: z.string().min(1),
			description: z.string().min(1),
			href: z.string().min(1),
			imageUrl: z.string().optional(),
			badgeText: z.string().optional(),
		}),
	),
});

export const servicesTrackSchema = z.object({
	sectionType: z.literal("services_track"),
	hiringLabel: z.string().trim().min(1).max(160).optional(),
	showHiringLink: z.boolean().optional(),
	eyebrow: z.string().min(1),
	subtitle: z.string().optional(),
	cta: ctaLinkSchema.optional(),
});

export const approachStepsSchema = z.object({
	sectionType: z.literal("approach_steps"),
	heading: z.string().min(1),
	guidingQuote: z.string().min(1),
	steps: z.array(
		z.object({
			stepLabel: z.string().min(1),
			title: z.string().min(1),
			description: z.string().min(1),
		}),
	),
});

export const impactCardsSchema = z.object({
	sectionType: z.literal("impact_cards"),
	headline: z.string().min(1),
	accentPhrase: z.string().optional(),
	cards: z.array(
		z.object({
			quote: z.string().min(1),
			attribution: z.string().min(1),
			tag: z.string().min(1),
		}),
	),
});

export const faqSplitSchema = z.object({
	sectionType: z.literal("faq_split"),
	heading: z.string().min(1),
	items: z.array(
		z.object({
			question: z.string().min(1),
			answer: z.string().min(1),
		}),
	),
});

export const ctaBannerSchema = z.object({
	sectionType: z.literal("cta_banner"),
	headline: z.string().min(1),
	accentPhrase: z.string().optional(),
	subtitle: z.string().min(1),
	primaryCta: ctaLinkSchema,
});

export const bentoGridSchema = z.object({
	sectionType: z.literal("bento_grid"),
	eyebrow: z.string().min(1),
	heading: z.string().min(1),
	accentPhrase: z.string().optional(),
	cards: z.array(
		z.object({
			title: z.string().min(1),
			description: z.string().min(1),
			badge: z.string().optional(),
			bullets: z.array(z.string()).optional(),
		}),
	),
});

export const teamGridSchema = z.object({
	sectionType: z.literal("team_grid"),
	eyebrow: z.string().min(1),
	heading: z.string().min(1),
	subtitle: z.string().optional(),
	members: z.array(
		z.object({
			name: z.string().min(1),
			role: z.string().min(1),
			bio: z.string().min(1),
			imageUrl: z.string().optional(),
		}),
	),
});

export const safeguardingBlockSchema = z.object({
	sectionType: z.literal("safeguarding_block"),
	eyebrow: z.string().min(1),
	heading: z.string().min(1),
	summary: z.string().min(1),
	commitments: z.array(z.string().min(1)),
	policyHref: z.string().min(1),
});

export const faithFoundationSchema = z.object({
	sectionType: z.literal("faith_foundation"),
	eyebrow: z.string().min(1),
	heading: z.string().min(1),
	scriptureReference: z.string().min(1),
	body: z.string().min(1),
	inclusivityNote: z.string().min(1),
});

export const partnersStripSchema = z.object({
	sectionType: z.literal("partners_strip"),
	heading: z.string().min(1),
	description: z.string().min(1),
	partners: z.array(
		z.object({
			name: z.string().min(1),
			role: z.string().min(1),
		}),
	),
});

export const richTextBlockSchema = z.object({
	sectionType: z.literal("rich_text_block"),
	eyebrow: z.string().optional(),
	heading: z.string().min(1),
	accentPhrase: z.string().optional(),
	sanitizedHtml: z.string().min(1),
});

export const contactSplitSchema = z.object({
	sectionType: z.literal("contact_split"),
	badgeText: z.string().min(1),
	headline: z.string().min(1),
	accentPhrase: z.string().optional(),
	intro: z.string().min(1),
	invitationQuote: z.string().min(1),
});

export const aboutHeroSchema = z.object({
	sectionType: z.literal("about_hero"),
	headline: z.string().min(1),
	accentPhrase: z.string().optional(),
	subtitle: z.string().min(1),
	primaryCta: ctaLinkSchema,
	imageUrl: z.string().default(""),
	imageAlt: z.string().default(""),
});

export const founderStorySchema = z.object({
	sectionType: z.literal("founder_story"),
	heading: z.string().min(1),
	storyBlocks: z.array(
		z.object({
			heading: z.string().min(1),
			paragraphs: z.array(z.string().min(1)),
		}),
	),
	founderName: z.string().min(1),
	founderRole: z.string().min(1),
	portraitUrl: z.string().default(""),
	portraitAlt: z.string().default(""),
	credentialsLabel: z.string().min(1),
	credentials: z.array(z.string().min(1)),
});

export const pageSectionContentSchema = z.discriminatedUnion("sectionType", [
	heroExpandingSchema,
	editorialHoverListSchema,
	pillarWheelSchema,
	featuredDeckSchema,
	servicesTrackSchema,
	approachStepsSchema,
	impactCardsSchema,
	faqSplitSchema,
	ctaBannerSchema,
	bentoGridSchema,
	teamGridSchema,
	safeguardingBlockSchema,
	faithFoundationSchema,
	partnersStripSchema,
	richTextBlockSchema,
	contactSplitSchema,
	aboutHeroSchema,
	founderStorySchema,
]);

export type PageSectionContent = z.infer<typeof pageSectionContentSchema>;
