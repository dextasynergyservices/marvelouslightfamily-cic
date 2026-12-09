import { type ReactNode, Suspense } from "react";
import { CloudWaveFooter } from "@/components/layout/CloudWaveFooter";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { ThemeVariablesInjector } from "@/components/layout/ThemeVariablesInjector";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { LenisWrapper } from "@/components/motion/LenisWrapper";
import { hasLiveDatabaseUrl } from "@/db";
import { SEED_NAVIGATION, SEED_SERVICES, SEED_SITE_SETTINGS } from "@/db/seed-data";
import {
	getNavigationConfig,
	getPublishedProgrammes,
	getPublishedServices,
	getSiteSettings,
} from "@/lib/queries/public";
import { SEND_SERVICE_SLUG, WORK_WITH_US_HREF } from "@/lib/send-vacancy";

function findSeedNav(key: "header" | "services_megamenu" | "resources_megamenu" | "footer") {
	return SEED_NAVIGATION.find((entry) => entry.key === key);
}

/**
 * Shared public layout wrapping all visitor-facing routes inside the Roveia visual frame:
 * Admin theme CSS variable injection, announcement bar, floating pill navbar + megamenus,
 * Lenis/custom-cursor desktop engine, and cloud-wave footer.
 */
export default async function PublicLayout({ children }: { children: ReactNode }) {
	type NavConfigMap = Awaited<ReturnType<typeof getNavigationConfig>>;
	const [settingsRow, navMap, servicesRows, programmesRows] = await Promise.all([
		getSiteSettings().catch(() => null),
		getNavigationConfig().catch((): NavConfigMap => ({})),
		getPublishedServices().catch(() => []),
		getPublishedProgrammes().catch(() => []),
	]);

	const settings = settingsRow ?? SEED_SITE_SETTINGS;
	const headerNav = navMap.header ?? findSeedNav("header");
	const servicesNav = navMap.services_megamenu ?? findSeedNav("services_megamenu");
	const resourcesNav = navMap.resources_megamenu ?? findSeedNav("resources_megamenu");
	const footerNav = navMap.footer ?? findSeedNav("footer");

	const hasSendService = hasLiveDatabaseUrl()
		? servicesRows.some((service) => service.slug === SEND_SERVICE_SLUG)
		: true;
	const footerColumns = (footerNav?.footerColumnsJson ?? []).map((column) => ({
		...column,
		links: column.links.filter(
			(link) => link.isVisible !== false && (hasSendService || link.href !== WORK_WITH_US_HREF),
		),
	}));
	const resolvedServices =
		servicesRows.length > 0
			? servicesRows
					.filter((service) => service.showInMegamenu)
					.map((service) => ({
						id: service.id,
						slug: service.slug,
						title: service.title,
						shortDescription: service.shortDescription,
						iconName: service.iconName,
					}))
			: SEED_SERVICES.filter((service) => service.showInMegamenu).map((service) => ({
					id: service.slug,
					slug: service.slug,
					title: service.title,
					shortDescription: service.shortDescription,
					iconName: service.iconName,
				}));

	const primaryProgramme = programmesRows[0];
	const spotlight = primaryProgramme
		? {
				slug: primaryProgramme.slug,
				title: primaryProgramme.title,
				subtitle: primaryProgramme.tagline,
				scheduleLabel: primaryProgramme.scheduleText,
				ageGroupLabel: primaryProgramme.ageRange,
				venueName: primaryProgramme.venueText || settings.venueName,
			}
		: {
				slug: "brilliant-minds-family-hub",
				title: "Brilliant Minds Family Hub",
				subtitle: "Warm sensory, creative & social sessions—no formal diagnosis needed.",
				scheduleLabel: "Thursdays & Fridays, 4:00 PM – 6:00 PM",
				ageGroupLabel: "Ages 6–12",
				venueName: settings.venueName,
			};

	return (
		<>
			<Suspense fallback={null}>
				<ThemeVariablesInjector tokens={settings.themeTokensJson} />
			</Suspense>

			<LenisWrapper enabled={settings.motionDefaultsJson.smoothScrollEnabled} />
			<CustomCursor enabled={settings.motionDefaultsJson.customCursorEnabled} />

			<FloatingNavbar
				siteName={settings.siteName}
				logoUrl={settings.logoUrl}
				logoAlt={settings.logoAlt}
				headerItems={headerNav?.itemsJson ?? []}
				ctaLabel={headerNav?.ctaLabel}
				ctaHref={headerNav?.ctaHref}
				servicesHeader={servicesNav?.megamenuHeaderJson}
				resourcesHeader={resourcesNav?.megamenuHeaderJson}
				services={resolvedServices}
				resourceCards={resourcesNav?.resourceCardsJson ?? []}
				spotlight={spotlight}
			/>

			<main id="main-content" className="flex-1">
				{children}
			</main>

			<CloudWaveFooter
				siteName={settings.siteName}
				logoUrl={settings.logoUrl}
				logoAlt={settings.logoAlt}
				venueName={settings.venueName}
				venueAddress={settings.venueAddress}
				contactPhone={settings.contactPhone}
				contactEmail={settings.contactEmail}
				lotteryAttributionText={settings.lotteryAttributionText}
				columns={footerColumns}
				ctaLabel={headerNav?.ctaLabel}
				ctaHref={headerNav?.ctaHref}
			/>
		</>
	);
}
