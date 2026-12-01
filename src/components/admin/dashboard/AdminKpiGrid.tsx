import {
	Calendar,
	Compass,
	FileText,
	HeartHandshake,
	Image as ImageIcon,
	Mail,
} from "lucide-react";
import type { AdminDashboardData } from "@/lib/admin/dashboard";

export function AdminKpiGrid({ kpis }: { kpis: AdminDashboardData["kpis"] }) {
	const cards = [
		{
			label: "Programme Fill Rate",
			value: `${kpis.programmeCapacityFillPct}%`,
			detail: `${kpis.activeProgrammes} active hub programme(s)`,
			icon: Compass,
			accent: "text-brand-teal",
		},
		{
			label: "Published Services",
			value: String(kpis.publishedServices),
			detail: `${kpis.publishedPages} published CMS pages`,
			icon: HeartHandshake,
			accent: "text-brand-navy",
		},
		{
			label: "Upcoming Events",
			value: String(kpis.upcomingEvents),
			detail: `${kpis.publishedPosts} published blog story`,
			icon: Calendar,
			accent: "text-brand-teal",
		},
		{
			label: "New Enquiries",
			value: String(kpis.newEnquiries),
			detail: `${kpis.mediaCount} Cloudinary assets stored`,
			icon: kpis.newEnquiries > 0 ? Mail : kpis.mediaCount > 0 ? ImageIcon : FileText,
			accent: "text-brand-magenta",
		},
	];

	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
			{cards.map((card) => {
				const Icon = card.icon;
				return (
					<article key={card.label} className="rounded-[24px] bg-white p-6 shadow-2xs">
						<div className="flex items-center justify-between gap-3">
							<p className="text-xs font-semibold tracking-wider text-ink/55 uppercase">
								{card.label}
							</p>
							<span className="flex size-9 items-center justify-center rounded-full bg-smoke">
								<Icon className={`size-4 ${card.accent}`} aria-hidden="true" />
							</span>
						</div>
						<p className="mt-4 text-3xl font-normal tracking-tight text-ink sm:text-4xl">
							{card.value}
						</p>
						<p className="mt-1.5 text-xs text-ink-muted">{card.detail}</p>
					</article>
				);
			})}
		</div>
	);
}
