import type { MetadataRoute } from "next";
import {
	SEED_BLOG_POST,
	SEED_EVENTS,
	SEED_PAGES,
	SEED_PROGRAMME,
	SEED_SERVICES,
} from "@/db/seed-data";
import { getEmailAppUrl } from "@/lib/email/url";
import {
	getPublishedBlogPosts,
	getPublishedEvents,
	getPublishedPagesForSitemap,
	getPublishedProgrammes,
	getPublishedServices,
} from "@/lib/queries/public";

const CORE_STATIC_ROUTES = [
	"",
	"/about",
	"/services",
	"/programmes",
	"/events",
	"/blog",
	"/contact",
	"/safeguarding",
	"/privacy",
	"/terms",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const baseUrl = getEmailAppUrl();
	const [livePages, liveServices, liveProgrammes, liveEvents, liveBlog] = await Promise.all([
		getPublishedPagesForSitemap(),
		getPublishedServices(),
		getPublishedProgrammes(),
		getPublishedEvents(),
		getPublishedBlogPosts(),
	]);

	const entries = new Map<string, MetadataRoute.Sitemap[number]>();

	for (const route of CORE_STATIC_ROUTES) {
		entries.set(`${baseUrl}${route}`, {
			url: `${baseUrl}${route || "/"}`,
			changeFrequency: route === "" ? "weekly" : "monthly",
			priority: route === "" ? 1.0 : 0.8,
		});
	}

	const pageList =
		livePages.length > 0
			? livePages
			: SEED_PAGES.map((p) => ({ slug: p.slug, updatedAt: new Date() }));
	for (const page of pageList) {
		if (page.slug === "home") {
			continue;
		}
		const url = `${baseUrl}/${page.slug}`;
		entries.set(url, {
			url,
			lastModified: page.updatedAt,
			changeFrequency: "monthly",
			priority: 0.7,
		});
	}

	const serviceList =
		liveServices.length > 0
			? liveServices
			: SEED_SERVICES.map((s) => ({ slug: s.slug, updatedAt: new Date() }));
	for (const service of serviceList) {
		const url = `${baseUrl}/services/${service.slug}`;
		entries.set(url, {
			url,
			lastModified: service.updatedAt,
			changeFrequency: "monthly",
			priority: 0.8,
		});
	}

	const programmeList =
		liveProgrammes.length > 0
			? liveProgrammes
			: [{ slug: SEED_PROGRAMME.slug, updatedAt: new Date() }];
	for (const prog of programmeList) {
		const url = `${baseUrl}/programmes/${prog.slug}`;
		entries.set(url, {
			url,
			lastModified: prog.updatedAt,
			changeFrequency: "weekly",
			priority: 0.85,
		});
	}

	const eventList =
		liveEvents.length > 0
			? liveEvents
			: SEED_EVENTS.map((e) => ({ slug: e.slug, updatedAt: new Date() }));
	for (const event of eventList) {
		const url = `${baseUrl}/events/${event.slug}`;
		entries.set(url, {
			url,
			lastModified: event.updatedAt,
			changeFrequency: "weekly",
			priority: 0.85,
		});
	}

	const postList =
		liveBlog.posts.length > 0
			? liveBlog.posts
			: [{ slug: SEED_BLOG_POST.slug, updatedAt: new Date() }];
	for (const post of postList) {
		const url = `${baseUrl}/blog/${post.slug}`;
		entries.set(url, {
			url,
			lastModified: post.updatedAt,
			changeFrequency: "monthly",
			priority: 0.75,
		});
	}

	return Array.from(entries.values());
}
