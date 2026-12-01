import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminKpiGrid } from "@/components/admin/dashboard/AdminKpiGrid";
import { AnalyticsBreakdownRow } from "@/components/admin/dashboard/AnalyticsBreakdownRow";
import { RecentActivityPanels } from "@/components/admin/dashboard/RecentActivityPanels";
import { RegistrationsHistogramCard } from "@/components/admin/dashboard/RegistrationsHistogramCard";
import { getAdminDashboardData } from "@/lib/admin/dashboard";
import AdminProtectedLoading from "./loading";

async function AdminDashboardContent() {
	await connection();
	const data = await getAdminDashboardData();

	return (
		<div className="mx-auto max-w-[1320px] space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						Overview &amp; Analytics
					</p>
					<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
						Marvellous Light Family CIC Portal
					</h1>
				</div>

				<div className="flex flex-wrap gap-2">
					<Link
						href="/admin/settings"
						className="rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-card-hover"
					>
						Theme &amp; Settings
					</Link>
					<Link
						href="/admin/media"
						className="rounded-full bg-brand-teal px-4 py-2 text-xs font-semibold text-white hover:bg-brand-teal-dark"
					>
						Media Library
					</Link>
				</div>
			</div>

			<AdminKpiGrid kpis={data.kpis} />

			<RegistrationsHistogramCard buckets={data.analytics.monthlyHistogram} />

			<AnalyticsBreakdownRow analytics={data.analytics} />

			<RecentActivityPanels
				registrations={data.recentRegistrations}
				auditLogs={data.recentAuditLogs}
			/>
		</div>
	);
}

/** Authenticated Admin Dashboard showing live KPIs, business charts, recent bookings, and paginated audit logs. */
export default function AdminDashboardPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminDashboardContent />
		</Suspense>
	);
}
