import {
	boolean,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const pageStatusEnum = pgEnum("page_status", ["draft", "published"]);
export const pageTypeEnum = pgEnum("page_type", ["system", "legal", "custom"]);
export const mediaResourceTypeEnum = pgEnum("media_resource_type", ["image", "video", "raw"]);

export interface ThemeTokens {
	brandNavy: string;
	brandMidnight: string;
	brandTeal: string;
	brandTealLight: string;
	brandTealDark: string;
	brandSky: string;
	brandIce: string;
	brandIceSoft: string;
	brandGold: string;
}

export interface MotionDefaults {
	customCursorEnabled: boolean;
	smoothScrollEnabled: boolean;
	reducedMotionRespect: boolean;
}

export interface AnnouncementBarConfig {
	enabled: boolean;
	text: string;
	ctaLabel?: string;
	ctaHref?: string;
	bgColor?: string;
}

export interface SocialLink {
	platform: string;
	label: string;
	href: string;
}

export interface SeoDefaults {
	titleTemplate: string;
	defaultTitle: string;
	defaultDescription: string;
	ogImageUrl?: string;
}

export interface NavItem {
	id: string;
	label: string;
	href: string;
	kind: "link" | "services_megamenu" | "resources_megamenu";
	isVisible: boolean;
	sortOrder: number;
}

export interface MegamenuResourceCard {
	id: string;
	title: string;
	description: string;
	href: string;
	eyebrow: string;
	badgeText?: string;
	iconName: string;
}

export interface MegamenuHeaderConfig {
	eyebrow: string;
	subtitle: string;
	ctaLabel?: string;
	ctaHref?: string;
}

export interface FooterColumn {
	id: string;
	heading: string;
	links: { label: string; href: string; isVisible?: boolean }[];
}

export const siteSettings = pgTable("site_settings", {
	id: text("id").primaryKey().default("default"),
	siteName: text("site_name").notNull(),
	tagline: text("tagline").notNull(),
	logoUrl: text("logo_url"),
	logoAlt: text("logo_alt").notNull(),
	faviconUrl: text("favicon_url"),
	contactPhone: text("contact_phone").notNull(),
	contactEmail: text("contact_email").notNull(),
	venueName: text("venue_name").notNull(),
	venueAddress: text("venue_address").notNull(),
	openingHours: text("opening_hours").notNull(),
	lotteryAttributionText: text("lottery_attribution_text").notNull(),
	lotteryLogoUrl: text("lottery_logo_url"),
	themeTokensJson: jsonb("theme_tokens_json").$type<ThemeTokens>().notNull(),
	motionDefaultsJson: jsonb("motion_defaults_json").$type<MotionDefaults>().notNull(),
	announcementBarJson: jsonb("announcement_bar_json").$type<AnnouncementBarConfig>().notNull(),
	socialLinksJson: jsonb("social_links_json").$type<SocialLink[]>().notNull(),
	seoDefaultsJson: jsonb("seo_defaults_json").$type<SeoDefaults>().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
	updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
});

export const navigationConfig = pgTable("navigation_config", {
	key: text("key").primaryKey(),
	itemsJson: jsonb("items_json").$type<NavItem[]>().notNull().default([]),
	ctaLabel: text("cta_label"),
	ctaHref: text("cta_href"),
	featuredEventId: uuid("featured_event_id"),
	featuredProgrammeId: uuid("featured_programme_id"),
	megamenuHeaderJson: jsonb("megamenu_header_json").$type<MegamenuHeaderConfig | null>(),
	resourceCardsJson: jsonb("resource_cards_json").$type<MegamenuResourceCard[] | null>(),
	footerColumnsJson: jsonb("footer_columns_json").$type<FooterColumn[] | null>(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
});

export const pages = pgTable(
	"pages",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		title: text("title").notNull(),
		pageType: pageTypeEnum("page_type").default("system").notNull(),
		status: pageStatusEnum("status").default("published").notNull(),
		seoTitle: text("seo_title"),
		seoDescription: text("seo_description"),
		ogImageUrl: text("og_image_url"),
		publishedAt: timestamp("published_at", { withTimezone: true }),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
	},
	(table) => [index("pages_slug_idx").on(table.slug)],
);

export const pageSections = pgTable(
	"page_sections",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		pageId: uuid("page_id")
			.notNull()
			.references(() => pages.id, { onDelete: "cascade" }),
		sectionKey: text("section_key").notNull(),
		sectionType: text("section_type").notNull(),
		sortOrder: integer("sort_order").default(0).notNull(),
		isVisible: boolean("is_visible").default(true).notNull(),
		status: pageStatusEnum("status").default("published").notNull(),
		draftContentJson: jsonb("draft_content_json").$type<Record<string, unknown>>().notNull(),
		publishedContentJson: jsonb("published_content_json")
			.$type<Record<string, unknown>>()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
	},
	(table) => [index("page_sections_page_order_idx").on(table.pageId, table.sortOrder)],
);

export const mediaAssets = pgTable(
	"media_assets",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		publicId: text("public_id").notNull().unique(),
		secureUrl: text("secure_url").notNull(),
		resourceType: mediaResourceTypeEnum("resource_type").default("image").notNull(),
		format: text("format"),
		width: integer("width"),
		height: integer("height"),
		bytes: integer("bytes").notNull(),
		folder: text("folder").notNull(),
		altText: text("alt_text").notNull(),
		caption: text("caption"),
		uploadedBy: text("uploaded_by").references(() => user.id, { onDelete: "set null" }),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [index("media_assets_folder_idx").on(table.folder)],
);

export type SiteSettings = typeof siteSettings.$inferSelect;
export type NavigationConfig = typeof navigationConfig.$inferSelect;
export type PageRecord = typeof pages.$inferSelect;
export type PageSectionRecord = typeof pageSections.$inferSelect;
export type MediaAsset = typeof mediaAssets.$inferSelect;
