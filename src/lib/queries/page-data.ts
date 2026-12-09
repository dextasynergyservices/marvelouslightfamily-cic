import type { RenderablePageSection } from "@/components/home/HomeSectionsRenderer";
import { hasLiveDatabaseUrl } from "@/db";
import { SEED_EVENTS, SEED_PAGES, SEED_SERVICES } from "@/db/seed-data";
import { SEND_SERVICE_SLUG, type Vacancy } from "@/lib/send-vacancy";
import {
	getPublishedEvents,
	getPublishedPageWithSections,
	getPublishedServiceBySlug,
	getPublishedServices,
} from "./public";

export interface ResolvedPageData {
	slug: string;
	title: string;
	seoTitle: string | null;
	seoDescription: string | null;
	sections: RenderablePageSection[];
}

/** Loads a published CMS page + visible sections, falling back safely to seed data if unseeded or in CI builds. */
export async function resolvePublishedPage(slug: string): Promise<ResolvedPageData | null> {
	const liveData = await getPublishedPageWithSections(slug);
	if (liveData) {
		return {
			slug: liveData.page.slug,
			title: liveData.page.title,
			seoTitle: liveData.page.seoTitle,
			seoDescription: liveData.page.seoDescription,
			sections: liveData.sections.map((section) => ({
				id: section.id,
				sectionKey: section.sectionKey,
				sectionType: section.sectionType,
				isVisible: section.isVisible,
				publishedContentJson: section.publishedContentJson,
			})),
		};
	}

	const seedPage = SEED_PAGES.find((page) => page.slug === slug);
	if (!seedPage) {
		return null;
	}

	return {
		slug: seedPage.slug,
		title: seedPage.title,
		seoTitle: seedPage.seoTitle,
		seoDescription: seedPage.seoDescription,
		sections: seedPage.sections.map((section) => ({
			id: `seed-${seedPage.slug}-${section.sectionKey}`,
			sectionKey: section.sectionKey,
			sectionType: section.sectionType,
			isVisible: true,
			publishedContentJson: section.content as unknown as Record<string, unknown>,
		})),
	};
}

export interface ResolvedServiceItem {
	id: string;
	slug: string;
	title: string;
	eyebrow: string;
	shortDescription: string;
	heroHeadline: string;
	accentPhrase: string | null;
	iconName: string | null;
	cardImageUrl: string | null;
	activityPillsJson: string[];
	detailSectionsJson: {
		vacancy?: Vacancy;
		eyebrow?: string;
		heading?: string;
		items?: { title: string; description: string; iconName?: string }[];
		outcomesHeading?: string;
		outcomes?: string[];
	} | null;
	faqsJson: { question: string; answer: string }[];
	seoTitle: string | null;
	seoDescription: string | null;
}

export function homeServiceCard(service: ResolvedServiceItem) {
	const { id, slug, title, shortDescription, iconName, activityPillsJson } = service;
	return {
		id,
		slug,
		title,
		shortDescription,
		iconName,
		activityPillsJson,
		hiring: slug === SEND_SERVICE_SLUG && service.detailSectionsJson?.vacancy?.status === "open",
	};
}

/** Loads all published services cleanly with CI seed fallback. */
export async function resolveAllPublishedServices(): Promise<ResolvedServiceItem[]> {
	const rows = await getPublishedServices();
	if (rows.length > 0 || hasLiveDatabaseUrl()) {
		return rows;
	}

	return SEED_SERVICES.map((service) => ({
		id: `seed-${service.slug}`,
		slug: service.slug,
		title: service.title,
		eyebrow: service.eyebrow,
		shortDescription: service.shortDescription,
		heroHeadline: service.heroHeadline,
		accentPhrase: service.accentPhrase,
		iconName: service.iconName,
		cardImageUrl: null,
		activityPillsJson: service.activityPillsJson,
		detailSectionsJson: service.detailSectionsJson,
		faqsJson: service.faqsJson,
		seoTitle: service.title,
		seoDescription: service.shortDescription,
	}));
}

/** Loads one published service by slug alongside matching published upcoming events. */
export async function resolveServiceDetailBySlug(slug: string) {
	const liveService = await getPublishedServiceBySlug(slug);
	const service: ResolvedServiceItem | null =
		liveService ??
		(() => {
			if (hasLiveDatabaseUrl()) return null;
			const seeded = SEED_SERVICES.find((item) => item.slug === slug);
			if (!seeded) {
				return null;
			}
			return {
				id: `seed-${seeded.slug}`,
				slug: seeded.slug,
				title: seeded.title,
				eyebrow: seeded.eyebrow,
				shortDescription: seeded.shortDescription,
				heroHeadline: seeded.heroHeadline,
				accentPhrase: seeded.accentPhrase,
				iconName: seeded.iconName,
				cardImageUrl: null,
				activityPillsJson: seeded.activityPillsJson,
				detailSectionsJson: seeded.detailSectionsJson,
				faqsJson: seeded.faqsJson,
				seoTitle: seeded.title,
				seoDescription: seeded.shortDescription,
			};
		})();

	if (!service) {
		return null;
	}

	const liveEvents = await getPublishedEvents();
	const relatedEvents =
		liveEvents.length > 0
			? liveEvents.filter((event) => event.serviceId === service.id)
			: SEED_EVENTS.filter((event) => event.serviceSlug === slug).map((event) => ({
					id: `seed-${event.slug}`,
					slug: event.slug,
					title: event.title,
					summary: event.summary,
					venueName: event.venueName,
					startAt: event.startAt,
				}));

	return { service, relatedEvents };
}
