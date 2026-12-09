import { ArrowLeft, Eye } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AboutSectionsRenderer } from "@/components/about/AboutSectionsRenderer";
import { ContactHeroSplitSection } from "@/components/contact/ContactHeroSplitSection";
import {
	HomeSectionsRenderer,
	type RenderablePageSection,
} from "@/components/home/HomeSectionsRenderer";
import { SEED_SITE_SETTINGS } from "@/db/seed-data";
import { getAdminPageStudioBySlug } from "@/lib/admin/pages";
import { homeServiceCard, resolveAllPublishedServices } from "@/lib/queries/page-data";
import { getSiteSettings } from "@/lib/queries/public";
import { AuthGuardError, requireAdminSession } from "@/lib/security/auth-guard";
import { contactSplitSchema } from "@/lib/validators/sections";

export const metadata: Metadata = {
	title: "Draft Preview | Marvellous Light Family CIC",
	robots: { index: false, follow: false },
};

const HOME_SECTION_TYPES = new Set([
	"hero_expanding",
	"editorial_hover_list",
	"pillar_wheel",
	"sticky_deck",
	"services_track",
	"approach_steps",
	"impact_cards",
]);

async function DraftPreviewContent({ params }: { params: Promise<{ pageKey: string }> }) {
	await connection();

	try {
		await requireAdminSession();
	} catch (error) {
		if (error instanceof AuthGuardError) {
			redirect("/admin/login");
		}
		throw error;
	}

	const { pageKey } = await params;
	const [studio, services, settingsRow] = await Promise.all([
		getAdminPageStudioBySlug(pageKey),
		resolveAllPublishedServices(),
		getSiteSettings(),
	]);

	if (!studio) {
		notFound();
	}

	const settings = settingsRow ?? SEED_SITE_SETTINGS;
	const draftRenderables: RenderablePageSection[] = studio.sections.map((section) => ({
		id: section.id,
		sectionKey: section.sectionKey,
		sectionType: section.sectionType,
		isVisible: section.isVisible,
		// Render draftContentJson cleanly through existing section renderers.
		publishedContentJson: section.draftContentJson,
	}));

	const contactSection = draftRenderables.find(
		(sec) => sec.isVisible && sec.sectionType === "contact_split",
	);
	const parsedContact = contactSection
		? contactSplitSchema.safeParse(contactSection.publishedContentJson)
		: null;

	const homeEligible = draftRenderables.filter(
		(sec) =>
			HOME_SECTION_TYPES.has(sec.sectionType) ||
			(studio.page.slug === "home" &&
				(sec.sectionType === "faq_split" || sec.sectionType === "cta_banner")),
	);
	const innerEligible = draftRenderables.filter(
		(sec) =>
			!HOME_SECTION_TYPES.has(sec.sectionType) &&
			sec.sectionType !== "contact_split" &&
			!(
				studio.page.slug === "home" &&
				(sec.sectionType === "faq_split" || sec.sectionType === "cta_banner")
			),
	);

	return (
		<div>
			{/* High-visibility Admin Draft Banner */}
			<div className="sticky top-0 z-40 border-b border-white/10 bg-black px-4 py-2.5 text-white">
				<div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
					<div className="flex items-center gap-2.5 text-xs sm:text-sm">
						<span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-black uppercase">
							<Eye className="size-3" aria-hidden="true" />
							Draft Preview
						</span>
						<span className="text-white/80">
							Previewing unpublished draft for{" "}
							<strong className="text-white">{studio.page.title}</strong> (
							<span className="font-mono text-brand-teal">
								{studio.page.slug === "home" ? "/" : `/${studio.page.slug}`}
							</span>
							)
						</span>
					</div>

					<Link
						href={`/admin/pages/${studio.page.slug}`}
						className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink hover:bg-brand-teal hover:text-white"
					>
						<ArrowLeft className="size-3.5" aria-hidden="true" />
						Back to Studio
					</Link>
				</div>
			</div>

			{parsedContact?.success ? (
				<ContactHeroSplitSection
					data={parsedContact.data}
					contactPhone={settings.contactPhone}
					contactEmail={settings.contactEmail}
					venueName={settings.venueName}
					venueAddress={settings.venueAddress}
					recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
				/>
			) : null}

			{homeEligible.length > 0 ? (
				<HomeSectionsRenderer
					isHome={pageKey === "home"}
					sections={homeEligible}
					services={services.map(homeServiceCard)}
				/>
			) : null}

			{innerEligible.length > 0 ? <AboutSectionsRenderer sections={innerEligible} /> : null}
		</div>
	);
}

export default function DraftPreviewPage({ params }: { params: Promise<{ pageKey: string }> }) {
	return (
		<Suspense fallback={<div className="min-h-[60vh] bg-smoke pt-28" />}>
			<DraftPreviewContent params={params} />
		</Suspense>
	);
}
