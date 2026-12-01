import { and, asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, hasLiveDatabaseUrl } from "@/db";
import {
	blogCategories,
	blogPosts,
	eventFormFields,
	events,
	navigationConfig,
	pageSections,
	pages,
	programmeFormFields,
	programmes,
	services,
	siteSettings,
} from "@/db/schema";
import { CACHE_TAGS } from "@/lib/cache";

async function runPublicQuery<T>(fallback: T, queryFn: () => Promise<T>): Promise<T> {
	if (!hasLiveDatabaseUrl()) {
		return fallback;
	}
	try {
		return await queryFn();
	} catch (error) {
		if (process.env.NEXT_PHASE === "phase-production-build") {
			return fallback;
		}
		throw error;
	}
}

export async function getSiteSettings() {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.siteSettings);

	return runPublicQuery(null, async () => {
		const [row] = await db
			.select()
			.from(siteSettings)
			.where(eq(siteSettings.id, "default"))
			.limit(1);
		return row ?? null;
	});
}

export async function getNavigationConfig() {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.navigation);

	return runPublicQuery<Record<string, typeof navigationConfig.$inferSelect>>({}, async () => {
		const rows = await db.select().from(navigationConfig);
		return Object.fromEntries(rows.map((row) => [row.key, row]));
	});
}

export async function getPublishedPageWithSections(slug: string) {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.pages, CACHE_TAGS.page(slug));

	return runPublicQuery(null, async () => {
		const [page] = await db
			.select()
			.from(pages)
			.where(and(eq(pages.slug, slug), eq(pages.status, "published")))
			.limit(1);

		if (!page) {
			return null;
		}

		const sections = await db
			.select()
			.from(pageSections)
			.where(
				and(
					eq(pageSections.pageId, page.id),
					eq(pageSections.isVisible, true),
					eq(pageSections.status, "published"),
				),
			)
			.orderBy(asc(pageSections.sortOrder));

		return { page, sections };
	});
}

export async function getPublishedServices() {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.services);

	return runPublicQuery<(typeof services.$inferSelect)[]>([], () =>
		db
			.select()
			.from(services)
			.where(eq(services.status, "published"))
			.orderBy(asc(services.sortOrder)),
	);
}

export async function getPublishedServiceBySlug(slug: string) {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.services, CACHE_TAGS.service(slug));

	return runPublicQuery(null, async () => {
		const [service] = await db
			.select()
			.from(services)
			.where(and(eq(services.slug, slug), eq(services.status, "published")))
			.limit(1);

		return service ?? null;
	});
}

export async function getPublishedProgrammes() {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.programmes);

	return runPublicQuery<(typeof programmes.$inferSelect)[]>([], () =>
		db
			.select()
			.from(programmes)
			.where(eq(programmes.status, "published"))
			.orderBy(asc(programmes.sortOrder)),
	);
}

export async function getPublishedProgrammeBySlug(slug: string) {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.programmes, CACHE_TAGS.programme(slug));

	return runPublicQuery(null, async () => {
		const [programme] = await db
			.select()
			.from(programmes)
			.where(and(eq(programmes.slug, slug), eq(programmes.status, "published")))
			.limit(1);

		if (!programme) {
			return null;
		}

		const formFields = await db
			.select()
			.from(programmeFormFields)
			.where(eq(programmeFormFields.programmeId, programme.id))
			.orderBy(asc(programmeFormFields.sortOrder));

		return { programme, formFields };
	});
}

export async function getPublishedEvents() {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.events);

	return runPublicQuery<(typeof events.$inferSelect)[]>([], () =>
		db.select().from(events).where(eq(events.status, "published")).orderBy(asc(events.startAt)),
	);
}

export async function getPublishedEventBySlug(slug: string) {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.events, CACHE_TAGS.event(slug));

	return runPublicQuery(null, async () => {
		const [event] = await db
			.select()
			.from(events)
			.where(and(eq(events.slug, slug), eq(events.status, "published")))
			.limit(1);

		if (!event) {
			return null;
		}

		const formFields = await db
			.select()
			.from(eventFormFields)
			.where(eq(eventFormFields.eventId, event.id))
			.orderBy(asc(eventFormFields.sortOrder));

		return { event, formFields };
	});
}

export async function getPublishedBlogPosts() {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.blog);

	return runPublicQuery<{
		categories: (typeof blogCategories.$inferSelect)[];
		posts: (typeof blogPosts.$inferSelect)[];
	}>({ categories: [], posts: [] }, async () => {
		const [categories, posts] = await Promise.all([
			db.select().from(blogCategories).orderBy(asc(blogCategories.sortOrder)),
			db
				.select()
				.from(blogPosts)
				.where(eq(blogPosts.status, "published"))
				.orderBy(desc(blogPosts.publishedAt)),
		]);

		return { categories, posts };
	});
}

export async function getPublishedPagesForSitemap() {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.pages);

	return runPublicQuery<{ slug: string; updatedAt: Date }[]>([], () =>
		db
			.select({ slug: pages.slug, updatedAt: pages.updatedAt })
			.from(pages)
			.where(eq(pages.status, "published"))
			.orderBy(asc(pages.slug)),
	);
}
