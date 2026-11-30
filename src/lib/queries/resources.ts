import { and, asc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, hasLiveDatabaseUrl } from "@/db";
import { blogCategories, blogPosts, eventRegistrations, programmeRegistrations } from "@/db/schema";
import { SEED_BLOG_CATEGORIES, SEED_BLOG_POST, SEED_EVENTS, SEED_PROGRAMME } from "@/db/seed-data";
import { CACHE_TAGS } from "@/lib/cache";
import type { DynamicFormFieldDef } from "@/lib/dynamic-zod";
import {
	getPublishedBlogPosts,
	getPublishedEventBySlug,
	getPublishedEvents,
	getPublishedProgrammeBySlug,
	getPublishedProgrammes,
} from "./public";

export interface ResolvedBlogCategory {
	id: string;
	slug: string;
	name: string;
	accentColor: string;
}

export interface ResolvedBlogPost {
	id: string;
	slug: string;
	title: string;
	excerpt: string;
	sanitizedHtml: string;
	coverImageUrl: string | null;
	coverImageAlt: string | null;
	categorySlug: string;
	categoryName: string;
	categoryAccent: string;
	authorName: string;
	authorRole: string;
	authorAvatarUrl: string | null;
	readingMinutes: number;
	isFeatured: boolean;
	publishedAt: Date | null;
	seoTitle: string | null;
	seoDescription: string | null;
}

export interface ResolvedEventItem {
	id: string;
	slug: string;
	title: string;
	eventType: "workshop" | "family_session" | "community" | "training";
	programmeId: string | null;
	summary: string;
	sanitizedHtml: string;
	sensoryAccessNotes: string | null;
	coverImageUrl: string | null;
	coverImageAlt: string | null;
	startAt: Date;
	endAt: Date;
	venueName: string;
	venueAddress: string;
	isFeatured: boolean;
	registrationEnabled: boolean;
	capacity: number | null;
	waitlistEnabled: boolean;
	registrationOpensAt: Date | null;
	registrationClosesAt: Date | null;
	confirmationMessage: string | null;
	confirmationEmailNote: string | null;
	confirmedCount: number;
	remainingSpots: number | null;
	seoTitle: string | null;
	seoDescription: string | null;
}

export interface ResolvedProgrammeItem {
	id: string;
	slug: string;
	title: string;
	eyebrow: string;
	tagline: string;
	ageRange: string;
	scheduleText: string;
	venueText: string;
	summary: string;
	sanitizedHtml: string;
	sensoryAccessNotes: string | null;
	coverImageUrl: string | null;
	coverImageAlt: string | null;
	highlightsJson: { label: string; value: string }[];
	isFeatured: boolean;
	registrationEnabled: boolean;
	capacity: number | null;
	waitlistEnabled: boolean;
	registrationOpensAt: Date | null;
	registrationClosesAt: Date | null;
	confirmationMessage: string | null;
	confirmationEmailNote: string | null;
	confirmedCount: number;
	remainingSpots: number | null;
	seoTitle: string | null;
	seoDescription: string | null;
}

async function getConfirmedEventSeatMap(): Promise<Record<string, number>> {
	"use cache";
	cacheLife("minutes");
	cacheTag(CACHE_TAGS.events);

	if (!hasLiveDatabaseUrl()) {
		return {};
	}
	try {
		const rows = await db
			.select({
				eventId: eventRegistrations.eventId,
				total: sql<number>`coalesce(sum(${eventRegistrations.attendeeCount}), 0)::int`,
			})
			.from(eventRegistrations)
			.where(eq(eventRegistrations.status, "confirmed"))
			.groupBy(eventRegistrations.eventId);

		return Object.fromEntries(rows.map((r) => [r.eventId, Number(r.total ?? 0)]));
	} catch {
		return {};
	}
}

async function getConfirmedProgrammeSeatMap(): Promise<Record<string, number>> {
	"use cache";
	cacheLife("minutes");
	cacheTag(CACHE_TAGS.programmes);

	if (!hasLiveDatabaseUrl()) {
		return {};
	}
	try {
		const rows = await db
			.select({
				programmeId: programmeRegistrations.programmeId,
				total: sql<number>`coalesce(sum(${programmeRegistrations.attendeeCount}), 0)::int`,
			})
			.from(programmeRegistrations)
			.where(eq(programmeRegistrations.status, "confirmed"))
			.groupBy(programmeRegistrations.programmeId);

		return Object.fromEntries(rows.map((r) => [r.programmeId, Number(r.total ?? 0)]));
	} catch {
		return {};
	}
}

async function getLiveBlogPostBySlug(slug: string) {
	"use cache";
	cacheLife("hours");
	cacheTag(CACHE_TAGS.blog, CACHE_TAGS.blogPost(slug));

	if (!hasLiveDatabaseUrl()) {
		return null;
	}
	try {
		const [row] = await db
			.select({
				post: blogPosts,
				category: blogCategories,
			})
			.from(blogPosts)
			.innerJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
			.where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")))
			.limit(1);

		return row ?? null;
	} catch {
		return null;
	}
}

function buildFallbackSeedPost(): ResolvedBlogPost {
	const cat =
		SEED_BLOG_CATEGORIES.find((c) => c.slug === SEED_BLOG_POST.categorySlug) ??
		SEED_BLOG_CATEGORIES[0];

	return {
		id: `seed-post-${SEED_BLOG_POST.slug}`,
		slug: SEED_BLOG_POST.slug,
		title: SEED_BLOG_POST.title,
		excerpt: SEED_BLOG_POST.excerpt,
		sanitizedHtml: SEED_BLOG_POST.sanitizedHtml,
		coverImageUrl: null,
		coverImageAlt: null,
		categorySlug: cat.slug,
		categoryName: cat.name,
		categoryAccent: cat.accentColor,
		authorName: SEED_BLOG_POST.authorName,
		authorRole: SEED_BLOG_POST.authorRole,
		authorAvatarUrl: null,
		readingMinutes: SEED_BLOG_POST.readingMinutes,
		isFeatured: SEED_BLOG_POST.isFeatured,
		publishedAt: SEED_BLOG_POST.publishedAt,
		seoTitle: SEED_BLOG_POST.title,
		seoDescription: SEED_BLOG_POST.excerpt,
	};
}

/** Loads published blog categories and posts with CI seed fallback and optional category filtering. */
export async function resolveBlogListing(categorySlug?: string): Promise<{
	categories: ResolvedBlogCategory[];
	posts: ResolvedBlogPost[];
}> {
	const live = await getPublishedBlogPosts();

	if (live.posts.length > 0 && live.categories.length > 0) {
		const catById = new Map(live.categories.map((cat) => [cat.id, cat]));
		const categories: ResolvedBlogCategory[] = live.categories.map((cat) => ({
			id: cat.id,
			slug: cat.slug,
			name: cat.name,
			accentColor: cat.accentColor,
		}));

		const allPosts: ResolvedBlogPost[] = live.posts.map((post) => {
			const cat = catById.get(post.categoryId);
			return {
				id: post.id,
				slug: post.slug,
				title: post.title,
				excerpt: post.excerpt,
				sanitizedHtml: post.sanitizedHtml,
				coverImageUrl: post.coverImageUrl,
				coverImageAlt: post.coverImageAlt,
				categorySlug: cat?.slug ?? "hub-updates",
				categoryName: cat?.name ?? "Hub Updates",
				categoryAccent: cat?.accentColor ?? "#13a5b8",
				authorName: post.authorName,
				authorRole: post.authorRole,
				authorAvatarUrl: post.authorAvatarUrl,
				readingMinutes: post.readingMinutes,
				isFeatured: post.isFeatured,
				publishedAt: post.publishedAt,
				seoTitle: post.seoTitle,
				seoDescription: post.seoDescription,
			};
		});

		const posts =
			categorySlug && categorySlug !== "all"
				? allPosts.filter((post) => post.categorySlug === categorySlug)
				: allPosts;

		return { categories, posts };
	}

	const categories: ResolvedBlogCategory[] = SEED_BLOG_CATEGORIES.map((c) => ({
		id: `seed-cat-${c.slug}`,
		slug: c.slug,
		name: c.name,
		accentColor: c.accentColor,
	}));
	const seedPost = buildFallbackSeedPost();
	const posts =
		categorySlug && categorySlug !== "all" && seedPost.categorySlug !== categorySlug
			? []
			: [seedPost];

	return { categories, posts };
}

/** Resolves a single published blog article by slug (live Neon DB with seed fallback). */
export async function resolveBlogPostBySlug(slug: string): Promise<ResolvedBlogPost | null> {
	const live = await getLiveBlogPostBySlug(slug);
	if (live) {
		return {
			id: live.post.id,
			slug: live.post.slug,
			title: live.post.title,
			excerpt: live.post.excerpt,
			sanitizedHtml: live.post.sanitizedHtml,
			coverImageUrl: live.post.coverImageUrl,
			coverImageAlt: live.post.coverImageAlt,
			categorySlug: live.category.slug,
			categoryName: live.category.name,
			categoryAccent: live.category.accentColor,
			authorName: live.post.authorName,
			authorRole: live.post.authorRole,
			authorAvatarUrl: live.post.authorAvatarUrl,
			readingMinutes: live.post.readingMinutes,
			isFeatured: live.post.isFeatured,
			publishedAt: live.post.publishedAt,
			seoTitle: live.post.seoTitle,
			seoDescription: live.post.seoDescription,
		};
	}

	const fallback = buildFallbackSeedPost();
	return fallback.slug === slug ? fallback : null;
}

/** Loads all published upcoming events with live confirmed seat counts. */
export async function resolveEventsListing(eventType?: string): Promise<ResolvedEventItem[]> {
	const [liveEvents, seatMap] = await Promise.all([
		getPublishedEvents(),
		getConfirmedEventSeatMap(),
	]);

	const items: ResolvedEventItem[] =
		liveEvents.length > 0
			? liveEvents.map((evt) => {
					const confirmedCount = seatMap[evt.id] ?? 0;
					const remainingSpots =
						evt.capacity === null ? null : Math.max(0, evt.capacity - confirmedCount);
					return {
						id: evt.id,
						slug: evt.slug,
						title: evt.title,
						eventType: evt.eventType,
						programmeId: evt.programmeId,
						summary: evt.summary,
						sanitizedHtml: evt.sanitizedHtml,
						sensoryAccessNotes: evt.sensoryAccessNotes,
						coverImageUrl: evt.coverImageUrl,
						coverImageAlt: evt.coverImageAlt,
						startAt: new Date(evt.startAt),
						endAt: new Date(evt.endAt),
						venueName: evt.venueName,
						venueAddress: evt.venueAddress,
						isFeatured: evt.isFeatured,
						registrationEnabled: evt.registrationEnabled,
						capacity: evt.capacity,
						waitlistEnabled: evt.waitlistEnabled,
						registrationOpensAt: evt.registrationOpensAt ? new Date(evt.registrationOpensAt) : null,
						registrationClosesAt: evt.registrationClosesAt
							? new Date(evt.registrationClosesAt)
							: null,
						confirmationMessage: evt.confirmationMessage,
						confirmationEmailNote: evt.confirmationEmailNote,
						confirmedCount,
						remainingSpots,
						seoTitle: evt.seoTitle,
						seoDescription: evt.seoDescription,
					};
				})
			: SEED_EVENTS.map((evt) => ({
					id: `seed-event-${evt.slug}`,
					slug: evt.slug,
					title: evt.title,
					eventType: evt.eventType,
					programmeId: `seed-prog-${SEED_PROGRAMME.slug}`,
					summary: evt.summary,
					sanitizedHtml: evt.sanitizedHtml,
					sensoryAccessNotes: evt.sensoryAccessNotes,
					coverImageUrl: null,
					coverImageAlt: null,
					startAt: evt.startAt,
					endAt: evt.endAt,
					venueName: evt.venueName,
					venueAddress: evt.venueAddress,
					isFeatured: evt.isFeatured,
					registrationEnabled: evt.registrationEnabled,
					capacity: evt.capacity,
					waitlistEnabled: evt.waitlistEnabled,
					registrationOpensAt: null,
					registrationClosesAt: null,
					confirmationMessage: evt.confirmationMessage,
					confirmationEmailNote: evt.confirmationEmailNote,
					confirmedCount: 0,
					remainingSpots: evt.capacity,
					seoTitle: evt.title,
					seoDescription: evt.summary,
				}));

	if (eventType && eventType !== "all") {
		return items.filter((item) => item.eventType === eventType);
	}
	return items;
}

/** Loads a single published event alongside its dynamic form fields & seat availability. */
export async function resolveEventDetailBySlug(slug: string): Promise<{
	event: ResolvedEventItem;
	formFields: DynamicFormFieldDef[];
} | null> {
	const [live, seatMap] = await Promise.all([
		getPublishedEventBySlug(slug),
		getConfirmedEventSeatMap(),
	]);

	if (live) {
		const confirmedCount = seatMap[live.event.id] ?? 0;
		const remainingSpots =
			live.event.capacity === null ? null : Math.max(0, live.event.capacity - confirmedCount);
		return {
			event: {
				id: live.event.id,
				slug: live.event.slug,
				title: live.event.title,
				eventType: live.event.eventType,
				programmeId: live.event.programmeId,
				summary: live.event.summary,
				sanitizedHtml: live.event.sanitizedHtml,
				sensoryAccessNotes: live.event.sensoryAccessNotes,
				coverImageUrl: live.event.coverImageUrl,
				coverImageAlt: live.event.coverImageAlt,
				startAt: new Date(live.event.startAt),
				endAt: new Date(live.event.endAt),
				venueName: live.event.venueName,
				venueAddress: live.event.venueAddress,
				isFeatured: live.event.isFeatured,
				registrationEnabled: live.event.registrationEnabled,
				capacity: live.event.capacity,
				waitlistEnabled: live.event.waitlistEnabled,
				registrationOpensAt: live.event.registrationOpensAt
					? new Date(live.event.registrationOpensAt)
					: null,
				registrationClosesAt: live.event.registrationClosesAt
					? new Date(live.event.registrationClosesAt)
					: null,
				confirmationMessage: live.event.confirmationMessage,
				confirmationEmailNote: live.event.confirmationEmailNote,
				confirmedCount,
				remainingSpots,
				seoTitle: live.event.seoTitle,
				seoDescription: live.event.seoDescription,
			},
			formFields: live.formFields.map((field) => ({
				fieldKey: field.fieldKey,
				label: field.label,
				fieldType: field.fieldType,
				placeholder: field.placeholder,
				helperText: field.helperText,
				optionsJson: field.optionsJson,
				validationJson: field.validationJson,
				isRequired: field.isRequired,
			})),
		};
	}

	const seeded = SEED_EVENTS.find((item) => item.slug === slug);
	if (!seeded) {
		return null;
	}

	return {
		event: {
			id: `seed-event-${seeded.slug}`,
			slug: seeded.slug,
			title: seeded.title,
			eventType: seeded.eventType,
			programmeId: `seed-prog-${SEED_PROGRAMME.slug}`,
			summary: seeded.summary,
			sanitizedHtml: seeded.sanitizedHtml,
			sensoryAccessNotes: seeded.sensoryAccessNotes,
			coverImageUrl: null,
			coverImageAlt: null,
			startAt: seeded.startAt,
			endAt: seeded.endAt,
			venueName: seeded.venueName,
			venueAddress: seeded.venueAddress,
			isFeatured: seeded.isFeatured,
			registrationEnabled: seeded.registrationEnabled,
			capacity: seeded.capacity,
			waitlistEnabled: seeded.waitlistEnabled,
			registrationOpensAt: null,
			registrationClosesAt: null,
			confirmationMessage: seeded.confirmationMessage,
			confirmationEmailNote: seeded.confirmationEmailNote,
			confirmedCount: 0,
			remainingSpots: seeded.capacity,
			seoTitle: seeded.title,
			seoDescription: seeded.summary,
		},
		formFields: seeded.formFields
			.slice()
			.sort((a, b) => a.sortOrder - b.sortOrder)
			.map((f) => ({
				fieldKey: f.fieldKey,
				label: f.label,
				fieldType: f.fieldType,
				placeholder: f.placeholder ?? null,
				helperText: f.helperText ?? null,
				optionsJson: f.optionsJson ?? null,
				validationJson: f.validationJson ?? null,
				isRequired: f.isRequired,
			})),
	};
}

/** Loads all published programmes alongside confirmed seat counts. */
export async function resolveProgrammesListing(): Promise<ResolvedProgrammeItem[]> {
	const [liveProgrammes, seatMap] = await Promise.all([
		getPublishedProgrammes(),
		getConfirmedProgrammeSeatMap(),
	]);

	if (liveProgrammes.length > 0) {
		return liveProgrammes.map((prog) => {
			const confirmedCount = seatMap[prog.id] ?? 0;
			const remainingSpots =
				prog.capacity === null ? null : Math.max(0, prog.capacity - confirmedCount);
			return {
				id: prog.id,
				slug: prog.slug,
				title: prog.title,
				eyebrow: prog.eyebrow,
				tagline: prog.tagline,
				ageRange: prog.ageRange,
				scheduleText: prog.scheduleText,
				venueText: prog.venueText,
				summary: prog.summary,
				sanitizedHtml: prog.sanitizedHtml,
				sensoryAccessNotes: prog.sensoryAccessNotes,
				coverImageUrl: prog.coverImageUrl,
				coverImageAlt: prog.coverImageAlt,
				highlightsJson: prog.highlightsJson,
				isFeatured: prog.isFeatured,
				registrationEnabled: prog.registrationEnabled,
				capacity: prog.capacity,
				waitlistEnabled: prog.waitlistEnabled,
				registrationOpensAt: prog.registrationOpensAt ? new Date(prog.registrationOpensAt) : null,
				registrationClosesAt: prog.registrationClosesAt
					? new Date(prog.registrationClosesAt)
					: null,
				confirmationMessage: prog.confirmationMessage,
				confirmationEmailNote: prog.confirmationEmailNote,
				confirmedCount,
				remainingSpots,
				seoTitle: prog.seoTitle,
				seoDescription: prog.seoDescription,
			};
		});
	}

	return [
		{
			id: `seed-prog-${SEED_PROGRAMME.slug}`,
			slug: SEED_PROGRAMME.slug,
			title: SEED_PROGRAMME.title,
			eyebrow: SEED_PROGRAMME.eyebrow,
			tagline: SEED_PROGRAMME.tagline,
			ageRange: SEED_PROGRAMME.ageRange,
			scheduleText: SEED_PROGRAMME.scheduleText,
			venueText: SEED_PROGRAMME.venueText,
			summary: SEED_PROGRAMME.summary,
			sanitizedHtml: SEED_PROGRAMME.sanitizedHtml,
			sensoryAccessNotes: SEED_PROGRAMME.sensoryAccessNotes,
			coverImageUrl: null,
			coverImageAlt: null,
			highlightsJson: SEED_PROGRAMME.highlightsJson,
			isFeatured: SEED_PROGRAMME.isFeatured,
			registrationEnabled: SEED_PROGRAMME.registrationEnabled,
			capacity: SEED_PROGRAMME.capacity,
			waitlistEnabled: SEED_PROGRAMME.waitlistEnabled,
			registrationOpensAt: null,
			registrationClosesAt: null,
			confirmationMessage: SEED_PROGRAMME.confirmationMessage,
			confirmationEmailNote: SEED_PROGRAMME.confirmationEmailNote,
			confirmedCount: 0,
			remainingSpots: SEED_PROGRAMME.capacity,
			seoTitle: SEED_PROGRAMME.title,
			seoDescription: SEED_PROGRAMME.summary,
		},
	];
}

/** Loads a single published programme alongside dynamic form fields, seat count, and linked upcoming events. */
export async function resolveProgrammeDetailBySlug(slug: string): Promise<{
	programme: ResolvedProgrammeItem;
	formFields: DynamicFormFieldDef[];
	linkedEvents: ResolvedEventItem[];
} | null> {
	const [live, seatMap, allEvents] = await Promise.all([
		getPublishedProgrammeBySlug(slug),
		getConfirmedProgrammeSeatMap(),
		resolveEventsListing(),
	]);

	if (live) {
		const confirmedCount = seatMap[live.programme.id] ?? 0;
		const remainingSpots =
			live.programme.capacity === null
				? null
				: Math.max(0, live.programme.capacity - confirmedCount);
		const linkedEvents = allEvents.filter((evt) => evt.programmeId === live.programme.id);

		return {
			programme: {
				id: live.programme.id,
				slug: live.programme.slug,
				title: live.programme.title,
				eyebrow: live.programme.eyebrow,
				tagline: live.programme.tagline,
				ageRange: live.programme.ageRange,
				scheduleText: live.programme.scheduleText,
				venueText: live.programme.venueText,
				summary: live.programme.summary,
				sanitizedHtml: live.programme.sanitizedHtml,
				sensoryAccessNotes: live.programme.sensoryAccessNotes,
				coverImageUrl: live.programme.coverImageUrl,
				coverImageAlt: live.programme.coverImageAlt,
				highlightsJson: live.programme.highlightsJson,
				isFeatured: live.programme.isFeatured,
				registrationEnabled: live.programme.registrationEnabled,
				capacity: live.programme.capacity,
				waitlistEnabled: live.programme.waitlistEnabled,
				registrationOpensAt: live.programme.registrationOpensAt
					? new Date(live.programme.registrationOpensAt)
					: null,
				registrationClosesAt: live.programme.registrationClosesAt
					? new Date(live.programme.registrationClosesAt)
					: null,
				confirmationMessage: live.programme.confirmationMessage,
				confirmationEmailNote: live.programme.confirmationEmailNote,
				confirmedCount,
				remainingSpots,
				seoTitle: live.programme.seoTitle,
				seoDescription: live.programme.seoDescription,
			},
			formFields: live.formFields.map((field) => ({
				fieldKey: field.fieldKey,
				label: field.label,
				fieldType: field.fieldType,
				placeholder: field.placeholder,
				helperText: field.helperText,
				optionsJson: field.optionsJson,
				validationJson: field.validationJson,
				isRequired: field.isRequired,
			})),
			linkedEvents,
		};
	}

	if (SEED_PROGRAMME.slug !== slug) {
		return null;
	}

	return {
		programme: (await resolveProgrammesListing())[0],
		formFields: SEED_PROGRAMME.formFields
			.slice()
			.sort((a, b) => a.sortOrder - b.sortOrder)
			.map((f) => ({
				fieldKey: f.fieldKey,
				label: f.label,
				fieldType: f.fieldType,
				placeholder: f.placeholder ?? null,
				helperText: f.helperText ?? null,
				optionsJson: f.optionsJson ?? null,
				validationJson: f.validationJson ?? null,
				isRequired: f.isRequired,
			})),
		linkedEvents: allEvents,
	};
}

/** Keeps unused `asc` import satisfied only when needed; re-exported cleanly via public queries. */
export { asc };
