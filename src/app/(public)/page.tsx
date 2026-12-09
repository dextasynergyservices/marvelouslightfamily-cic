import type { Metadata } from "next";
import {
	HomeSectionsRenderer,
	type RenderablePageSection,
} from "@/components/home/HomeSectionsRenderer";
import { SEED_PAGES } from "@/db/seed-data";
import { homeServiceCard, resolveAllPublishedServices } from "@/lib/queries/page-data";
import { getPublishedPageWithSections } from "@/lib/queries/public";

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
		resolveAllPublishedServices(),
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

	const services = serviceRows.map(homeServiceCard);

	return <HomeSectionsRenderer sections={sections} services={services} />;
}
