import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, hasLiveDatabaseUrl } from "@/db";
import { type PageRecord, type PageSectionRecord, pageSections, pages } from "@/db/schema/cms";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { type PageSectionContent, pageSectionContentSchema } from "@/lib/validators/sections";
import { sectionHasUnpublishedChanges } from "./section-catalog";

export { sectionHasUnpublishedChanges };

export const RESERVED_PAGE_SLUGS = new Set([
	"home",
	"about",
	"services",
	"contact",
	"blog",
	"events",
	"programmes",
	"admin",
	"api",
	"preview",
	"design-system",
]);

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createCustomPageSchema = z.object({
	title: z.string().trim().min(2, "Page title must be at least 2 characters.").max(120),
	slug: z
		.string()
		.trim()
		.toLowerCase()
		.regex(slugRegex, "Slug may only contain lowercase letters, numbers, and hyphens.")
		.refine((val) => !RESERVED_PAGE_SLUGS.has(val), "That URL slug is reserved by the platform."),
	seoTitle: z.string().trim().max(160).optional().nullable(),
	seoDescription: z.string().trim().max(320).optional().nullable(),
	ogImageUrl: z.string().trim().max(500).optional().nullable(),
});

export const sectionDraftInputSchema = z.object({
	id: z.string().uuid().optional(),
	sectionKey: z.string().trim().min(1).max(120),
	sectionType: z.string().trim().min(1).max(80),
	sortOrder: z.number().int().min(0),
	isVisible: z.boolean(),
	draftContentJson: pageSectionContentSchema,
});

export const savePageDraftSchema = z.object({
	title: z.string().trim().min(2, "Page title is required.").max(120),
	seoTitle: z.string().trim().max(160).optional().nullable(),
	seoDescription: z.string().trim().max(320).optional().nullable(),
	ogImageUrl: z.string().trim().max(500).optional().nullable(),
	sections: z.array(sectionDraftInputSchema),
});

export interface AdminPageListItem {
	id: string;
	slug: string;
	title: string;
	pageType: PageRecord["pageType"];
	status: PageRecord["status"];
	sectionCount: number;
	hasUnpublishedDrafts: boolean;
	updatedAt: string;
	publishedAt: string | null;
}

/** Sanitizes HTML fields inside any typed section content before storing or publishing. */
export function sanitizeSectionDraftContent(content: PageSectionContent): PageSectionContent {
	if (content.sectionType === "rich_text_block") {
		return {
			...content,
			sanitizedHtml: sanitizeRichHtml(content.sanitizedHtml),
		};
	}
	return content;
}

/** Loads all CMS pages along with section totals and draft-diff indicators. */
export async function getAdminPagesList(): Promise<AdminPageListItem[]> {
	if (!hasLiveDatabaseUrl()) {
		return [];
	}

	const [allPages, allSections] = await Promise.all([
		db.select().from(pages).orderBy(asc(pages.pageType), asc(pages.title)),
		db
			.select({
				pageId: pageSections.pageId,
				status: pageSections.status,
				draftContentJson: pageSections.draftContentJson,
				publishedContentJson: pageSections.publishedContentJson,
			})
			.from(pageSections),
	]);

	const statsByPage = new Map<string, { count: number; hasDrafts: boolean }>();
	for (const sec of allSections) {
		const current = statsByPage.get(sec.pageId) ?? { count: 0, hasDrafts: false };
		current.count += 1;
		if (!current.hasDrafts && sectionHasUnpublishedChanges(sec)) {
			current.hasDrafts = true;
		}
		statsByPage.set(sec.pageId, current);
	}

	return allPages.map((page) => {
		const stats = statsByPage.get(page.id) ?? { count: 0, hasDrafts: false };
		return {
			id: page.id,
			slug: page.slug,
			title: page.title,
			pageType: page.pageType,
			status: page.status,
			sectionCount: stats.count,
			hasUnpublishedDrafts: stats.hasDrafts || page.status === "draft",
			updatedAt: page.updatedAt.toISOString(),
			publishedAt: page.publishedAt ? page.publishedAt.toISOString() : null,
		};
	});
}

export interface AdminPageStudioData {
	page: PageRecord;
	sections: PageSectionRecord[];
}

/** Loads one CMS page and its ordered `page_sections` for the Studio workspace. */
export async function getAdminPageStudioBySlug(slug: string): Promise<AdminPageStudioData | null> {
	if (!hasLiveDatabaseUrl()) {
		return null;
	}

	const [page] = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
	if (!page) {
		return null;
	}

	const sections = await db
		.select()
		.from(pageSections)
		.where(eq(pageSections.pageId, page.id))
		.orderBy(asc(pageSections.sortOrder));

	return { page, sections };
}
