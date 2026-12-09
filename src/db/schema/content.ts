import {
	boolean,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import type { Vacancy } from "@/lib/send-vacancy";
import { pageStatusEnum } from "./cms";

export interface ServiceDetailSection {
	vacancy?: Vacancy;
	eyebrow: string;
	heading: string;
	items: {
		title: string;
		description: string;
		iconName?: string;
		badge?: string;
	}[];
	outcomesHeading: string;
	outcomes: string[];
}

export interface FaqItem {
	question: string;
	answer: string;
}

export interface ProgrammeHighlight {
	label: string;
	value: string;
}

export interface GalleryMediaItem {
	url: string;
	alt: string;
	caption?: string;
}

export const services = pgTable(
	"services",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		title: text("title").notNull(),
		eyebrow: text("eyebrow").notNull(),
		shortDescription: text("short_description").notNull(),
		heroHeadline: text("hero_headline").notNull(),
		accentPhrase: text("accent_phrase"),
		cardImageUrl: text("card_image_url"),
		cardImageHoverUrl: text("card_image_hover_url"),
		iconName: text("icon_name").notNull().default("Heart"),
		activityPillsJson: jsonb("activity_pills_json").$type<string[]>().notNull().default([]),
		detailSectionsJson: jsonb("detail_sections_json").$type<ServiceDetailSection>().notNull(),
		faqsJson: jsonb("faqs_json").$type<FaqItem[]>().notNull().default([]),
		showInMegamenu: boolean("show_in_megamenu").default(true).notNull(),
		sortOrder: integer("sort_order").default(0).notNull(),
		status: pageStatusEnum("status").default("published").notNull(),
		seoTitle: text("seo_title"),
		seoDescription: text("seo_description"),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("services_slug_idx").on(table.slug),
		index("services_order_idx").on(table.sortOrder),
	],
);

export const blogCategories = pgTable(
	"blog_categories",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		name: text("name").notNull(),
		accentColor: text("accent_color").default("#13a5b8").notNull(),
		sortOrder: integer("sort_order").default(0).notNull(),
	},
	(table) => [index("blog_categories_slug_idx").on(table.slug)],
);

export const blogPosts = pgTable(
	"blog_posts",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		title: text("title").notNull(),
		excerpt: text("excerpt").notNull(),
		sanitizedHtml: text("sanitized_html").notNull(),
		coverImageUrl: text("cover_image_url"),
		coverImageAlt: text("cover_image_alt"),
		categoryId: uuid("category_id")
			.notNull()
			.references(() => blogCategories.id, { onDelete: "restrict" }),
		authorName: text("author_name").notNull(),
		authorRole: text("author_role").notNull(),
		authorAvatarUrl: text("author_avatar_url"),
		readingMinutes: integer("reading_minutes").default(4).notNull(),
		isFeatured: boolean("is_featured").default(false).notNull(),
		status: pageStatusEnum("status").default("published").notNull(),
		publishedAt: timestamp("published_at", { withTimezone: true }),
		seoTitle: text("seo_title"),
		seoDescription: text("seo_description"),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("blog_posts_slug_idx").on(table.slug),
		index("blog_posts_status_pub_idx").on(table.status, table.publishedAt),
	],
);

export const programmes = pgTable(
	"programmes",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		title: text("title").notNull(),
		eyebrow: text("eyebrow").notNull(),
		tagline: text("tagline").notNull(),
		ageRange: text("age_range").notNull(),
		scheduleText: text("schedule_text").notNull(),
		venueText: text("venue_text").notNull(),
		summary: text("summary").notNull(),
		sanitizedHtml: text("sanitized_html").notNull(),
		sensoryAccessNotes: text("sensory_access_notes"),
		coverImageUrl: text("cover_image_url"),
		coverImageAlt: text("cover_image_alt"),
		highlightsJson: jsonb("highlights_json").$type<ProgrammeHighlight[]>().notNull().default([]),
		galleryJson: jsonb("gallery_json").$type<GalleryMediaItem[]>().notNull().default([]),
		isFeatured: boolean("is_featured").default(false).notNull(),
		registrationEnabled: boolean("registration_enabled").default(true).notNull(),
		capacity: integer("capacity"),
		waitlistEnabled: boolean("waitlist_enabled").default(true).notNull(),
		registrationOpensAt: timestamp("registration_opens_at", { withTimezone: true }),
		registrationClosesAt: timestamp("registration_closes_at", { withTimezone: true }),
		confirmationMessage: text("confirmation_message"),
		confirmationEmailNote: text("confirmation_email_note"),
		status: pageStatusEnum("status").default("published").notNull(),
		sortOrder: integer("sort_order").default(0).notNull(),
		seoTitle: text("seo_title"),
		seoDescription: text("seo_description"),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("programmes_slug_idx").on(table.slug),
		index("programmes_order_idx").on(table.sortOrder),
	],
);

export type Service = typeof services.$inferSelect;
export type BlogCategory = typeof blogCategories.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
export type Programme = typeof programmes.$inferSelect;
