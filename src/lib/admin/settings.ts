import { z } from "zod";

const hexColorSchema = z
	.string()
	.trim()
	.regex(/^#[0-9a-fA-F]{6}$/, "Enter a 6-digit hex color like #13A5B8");

export const updateSiteSettingsSchema = z.object({
	siteName: z.string().trim().min(2).max(120),
	tagline: z.string().trim().min(2).max(240),
	logoUrl: z.string().trim().max(500).nullable().optional(),
	logoAlt: z.string().trim().min(2).max(160),
	faviconUrl: z.string().trim().max(500).nullable().optional(),
	contactPhone: z.string().trim().min(5).max(40),
	contactEmail: z.string().trim().email().max(200),
	venueName: z.string().trim().min(2).max(160),
	venueAddress: z.string().trim().min(5).max(300),
	openingHours: z.string().trim().min(2).max(160),
	lotteryAttributionText: z.string().trim().min(2).max(200),
	lotteryLogoUrl: z.string().trim().max(500).nullable().optional(),
	themeTokensJson: z.object({
		brandNavy: hexColorSchema,
		brandMidnight: hexColorSchema,
		brandTeal: hexColorSchema,
		brandTealLight: hexColorSchema,
		brandTealDark: hexColorSchema,
		brandSky: hexColorSchema,
		brandIce: hexColorSchema,
		brandIceSoft: hexColorSchema,
		brandGold: hexColorSchema,
	}),
	motionDefaultsJson: z.object({
		customCursorEnabled: z.boolean(),
		smoothScrollEnabled: z.boolean(),
		reducedMotionRespect: z.boolean(),
	}),
	announcementBarJson: z.object({
		enabled: z.boolean(),
		text: z.string().trim().max(240),
		ctaLabel: z.string().trim().max(60).optional(),
		ctaHref: z.string().trim().max(200).optional(),
		bgColor: hexColorSchema.optional(),
	}),
	seoDefaultsJson: z.object({
		titleTemplate: z.string().trim().min(2).max(100),
		defaultTitle: z.string().trim().min(2).max(160),
		defaultDescription: z.string().trim().min(10).max(320),
		ogImageUrl: z.string().trim().max(500).optional(),
	}),
});

export type UpdateSiteSettingsInput = z.infer<typeof updateSiteSettingsSchema>;

export const updateNavigationSchema = z.object({
	headerItems: z.array(
		z.object({
			id: z.string().min(1),
			label: z.string().trim().min(1).max(60),
			href: z.string().trim().min(1).max(200),
			kind: z.enum(["link", "services_megamenu", "resources_megamenu"]),
			isVisible: z.boolean(),
			sortOrder: z.number().int(),
		}),
	),
	ctaLabel: z.string().trim().min(1).max(60),
	ctaHref: z.string().trim().min(1).max(200),
	servicesHeader: z.object({
		eyebrow: z.string().trim().min(1).max(80),
		subtitle: z.string().trim().min(1).max(200),
		ctaLabel: z.string().trim().optional(),
		ctaHref: z.string().trim().optional(),
	}),
	resourcesHeader: z.object({
		eyebrow: z.string().trim().min(1).max(80),
		subtitle: z.string().trim().min(1).max(200),
	}),
	resourceCards: z.array(
		z.object({
			id: z.string().min(1),
			title: z.string().trim().min(1).max(80),
			description: z.string().trim().min(1).max(240),
			href: z.string().trim().min(1).max(200),
			eyebrow: z.string().trim().min(1).max(60),
			badgeText: z.string().trim().optional(),
			iconName: z.string().trim().min(1).max(40),
		}),
	),
	footerColumns: z.array(
		z.object({
			id: z.string().min(1),
			heading: z.string().trim().min(1).max(60),
			links: z.array(
				z.object({
					isVisible: z.boolean().optional(),
					label: z.string().trim().min(1).max(60),
					href: z.string().trim().min(1).max(200),
				}),
			),
		}),
	),
});
