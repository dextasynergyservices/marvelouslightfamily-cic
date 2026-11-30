import type { Metadata } from "next";
import {
	HomeSectionsRenderer,
	type RenderablePageSection,
} from "@/components/home/HomeSectionsRenderer";
import type { HomeServiceCardItem } from "@/components/home/ServicesTrackSection";
import { SEED_PAGES, SEED_SERVICES } from "@/db/seed-data";
import { getPublishedPageWithSections, getPublishedServices } from "@/lib/queries/public";

const FALLBACK_HOME_PAGE = SEED_PAGES.find((page) => page.slug === "home");

export async function generateMetadata(): Promise<Metadata> {
	const data = await getPublishedPageWithSections("home");
	const title =
		data?.page.seoTitle ?? FALLBACK_HOME_PAGE?.seoTitle ?? "Marvellous Light Family CIC";
	const description =
		data?.page.seoDescription ??
		FALLBACK_HOME_PAGE?.seoDescription ??
		"Creating spaces where every child is valued, supported and able to thrive.";

	return {
		title,
		description,
	};
}

/** Dynamic Home route (`/`) hydrated from Neon Postgres (`'use cache'`) with seed fallbacks for CI builds. */
export default async function HomePage() {
	const [homeData, serviceRows] = await Promise.all([
		getPublishedPageWithSections("home"),
		getPublishedServices(),
	]);

	const sections: RenderablePageSection[] =
		homeData && homeData.sections.length > 0
			? homeData.sections.map((section) => ({
					id: section.id,
					sectionKey: section.sectionKey,
					sectionType: section.sectionType,
					isVisible: section.isVisible,
					publishedContentJson: section.publishedContentJson,
				}))
			: (FALLBACK_HOME_PAGE?.sections ?? []).map((section) => ({
					id: `seed-${section.sectionKey}`,
					sectionKey: section.sectionKey,
					sectionType: section.sectionType,
					isVisible: true,
					publishedContentJson: section.content as unknown as Record<string, unknown>,
				}));

	const services: HomeServiceCardItem[] =
		serviceRows.length > 0
			? serviceRows.map((service) => ({
					id: service.id,
					slug: service.slug,
					title: service.title,
					shortDescription: service.shortDescription,
					iconName: service.iconName,
					activityPillsJson: service.activityPillsJson,
				}))
			: SEED_SERVICES.map((service) => ({
					id: `seed-${service.slug}`,
					slug: service.slug,
					title: service.title,
					shortDescription: service.shortDescription,
					iconName: service.iconName,
					activityPillsJson: service.activityPillsJson,
				}));

	return <HomeSectionsRenderer sections={sections} services={services} />;
}
