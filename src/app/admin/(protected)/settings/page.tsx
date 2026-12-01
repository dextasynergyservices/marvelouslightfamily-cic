import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SettingsStudioClient } from "@/components/admin/settings/SettingsStudioClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { siteSettings } from "@/db/schema/cms";
import { SEED_SITE_SETTINGS } from "@/db/seed-data";
import { getAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

async function AdminSettingsContent() {
	const session = await getAdminSession();
	if (session?.user.role !== "admin") {
		redirect("/admin");
	}

	const row = hasLiveDatabaseUrl()
		? (await db.select().from(siteSettings).where(eq(siteSettings.id, "default")).limit(1))[0]
		: null;

	const current = row ?? SEED_SITE_SETTINGS;

	return (
		<div className="mx-auto max-w-[1160px] space-y-6">
			<div>
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Administration
				</p>
				<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
					Global Settings &amp; Theme Studio
				</h1>
				<p className="mt-1 text-sm text-ink-muted">
					Adjust organisation details, brand logos, live CSS colors, announcement bar, and SEO
					defaults.
				</p>
			</div>

			<SettingsStudioClient
				initial={{
					siteName: current.siteName,
					tagline: current.tagline,
					logoUrl: current.logoUrl,
					logoAlt: current.logoAlt,
					faviconUrl: current.faviconUrl,
					contactPhone: current.contactPhone,
					contactEmail: current.contactEmail,
					venueName: current.venueName,
					venueAddress: current.venueAddress,
					openingHours: current.openingHours,
					lotteryAttributionText: current.lotteryAttributionText,
					lotteryLogoUrl: current.lotteryLogoUrl,
					themeTokensJson: current.themeTokensJson,
					motionDefaultsJson: current.motionDefaultsJson,
					announcementBarJson: current.announcementBarJson,
					seoDefaultsJson: current.seoDefaultsJson,
				}}
			/>
		</div>
	);
}

/** Admin-only Global Brand Settings & Theme Studio page. */
export default function AdminSettingsPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminSettingsContent />
		</Suspense>
	);
}
