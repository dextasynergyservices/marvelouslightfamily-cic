import { redirect } from "next/navigation";
import { Suspense } from "react";
import { NavigationManagerClient } from "@/components/admin/navigation/NavigationManagerClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { navigationConfig } from "@/db/schema/cms";
import { SEED_NAVIGATION } from "@/db/seed-data";
import { getAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

async function AdminNavigationContent() {
	const session = await getAdminSession();
	if (session?.user.role !== "admin") {
		redirect("/admin");
	}

	const rows = hasLiveDatabaseUrl() ? await db.select().from(navigationConfig) : [];
	const byKey = new Map(rows.map((r) => [r.key, r]));

	const seedHeader = SEED_NAVIGATION.find((n) => n.key === "header");
	const seedServices = SEED_NAVIGATION.find((n) => n.key === "services_megamenu");
	const seedResources = SEED_NAVIGATION.find((n) => n.key === "resources_megamenu");
	const seedFooter = SEED_NAVIGATION.find((n) => n.key === "footer");

	const header = byKey.get("header");
	const servicesMega = byKey.get("services_megamenu");
	const resourcesMega = byKey.get("resources_megamenu");
	const footer = byKey.get("footer");

	return (
		<div className="mx-auto max-w-[1160px] space-y-6">
			<div>
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Administration
				</p>
				<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
					Navigation &amp; Megamenu Manager
				</h1>
				<p className="mt-1 text-sm text-ink-muted">
					Manage floating header links, primary CTA, Services &amp; Resources megamenu intro copy,
					and footer link groups.
				</p>
			</div>

			<NavigationManagerClient
				initial={{
					headerItems: header?.itemsJson ?? seedHeader?.itemsJson ?? [],
					ctaLabel: header?.ctaLabel ?? seedHeader?.ctaLabel ?? "Register / Get In Touch",
					ctaHref: header?.ctaHref ?? seedHeader?.ctaHref ?? "/contact",
					servicesHeader: servicesMega?.megamenuHeaderJson ??
						seedServices?.megamenuHeaderJson ?? {
							eyebrow: "What We Provide",
							subtitle: "Child-centred support across Birmingham.",
						},
					resourcesHeader: resourcesMega?.megamenuHeaderJson ??
						seedResources?.megamenuHeaderJson ?? {
							eyebrow: "Resources & Hubs",
							subtitle: "Stories, events and weekly hubs.",
						},
					resourceCards: resourcesMega?.resourceCardsJson ?? seedResources?.resourceCardsJson ?? [],
					footerColumns: footer?.footerColumnsJson ?? seedFooter?.footerColumnsJson ?? [],
				}}
			/>
		</div>
	);
}

/** Admin-only Navigation & Megamenu Manager page. */
export default function AdminNavigationPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminNavigationContent />
		</Suspense>
	);
}
