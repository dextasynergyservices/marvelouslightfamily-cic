import Link from "next/link";
import type { AdminDashboardData } from "@/lib/admin/dashboard";
import { cn } from "@/lib/utils";

const CIRCUMFERENCE = 2 * Math.PI * 36;

export function AnalyticsBreakdownRow({
	analytics,
}: {
	analytics: AdminDashboardData["analytics"];
}) {
	const { registrationStatus, enquiryByType, capacityItems } = analytics;

	const statusSlices = [
		{ label: "Confirmed", count: registrationStatus.confirmed, color: "#13a5b8" },
		{ label: "Attended", count: registrationStatus.attended, color: "#77498a" },
		{ label: "Waitlisted", count: registrationStatus.waitlisted, color: "#ee9f0b" },
		{ label: "Cancelled", count: registrationStatus.cancelled, color: "#e65376" },
	];
	const totalRegs = Math.max(
		1,
		statusSlices.reduce((sum, s) => sum + s.count, 0),
	);
	const rawTotalRegs = statusSlices.reduce((sum, s) => sum + s.count, 0);

	const segments = statusSlices.reduce<
		Array<{ label: string; count: number; color: string; dashArray: string; dashOffset: number }>
	>((acc, slice) => {
		const previousLength = acc.reduce(
			(sum, item) => sum + Number.parseFloat(item.dashArray.split(" ")[0] ?? "0"),
			0,
		);
		const sliceLength = rawTotalRegs > 0 ? (slice.count / totalRegs) * CIRCUMFERENCE : 0;
		acc.push({
			...slice,
			dashArray: `${sliceLength} ${CIRCUMFERENCE - sliceLength}`,
			dashOffset: -previousLength,
		});
		return acc;
	}, []);

	const enquiryBars = [
		{ label: "Parents & Carers", value: enquiryByType.parent_carer, barClass: "bg-brand-teal" },
		{ label: "Volunteers", value: enquiryByType.volunteer, barClass: "bg-brand-plum" },
		{ label: "Schools & Partners", value: enquiryByType.school_partner, barClass: "bg-brand-gold" },
		{ label: "General", value: enquiryByType.general, barClass: "bg-brand-coral" },
	];
	const maxEnquiry = Math.max(1, ...enquiryBars.map((b) => b.value));

	return (
		<div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
			{/* 1. Booking Outcomes Donut Chart */}
			<section className="rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-4">
				<p className="text-xs font-semibold tracking-widest text-brand-plum uppercase">
					Booking Outcomes
				</p>
				<h2 className="mt-1 text-lg font-medium text-ink">Registration Status Split</h2>

				<div className="mt-5 flex items-center gap-5">
					<div className="relative h-28 w-28 shrink-0">
						<svg viewBox="0 0 96 96" className="size-full -rotate-90" aria-hidden="true">
							<circle
								cx="48"
								cy="48"
								r="36"
								fill="none"
								stroke="rgba(0,0,0,0.06)"
								strokeWidth="12"
							/>
							{rawTotalRegs > 0
								? segments.map((seg) => (
										<circle
											key={seg.label}
											cx="48"
											cy="48"
											r="36"
											fill="none"
											stroke={seg.color}
											strokeWidth="12"
											strokeDasharray={seg.dashArray}
											strokeDashoffset={seg.dashOffset}
										/>
									))
								: null}
						</svg>
						<div className="absolute inset-0 flex flex-col items-center justify-center text-center">
							<span className="text-lg font-semibold tabular-nums text-ink">
								{registrationStatus.totalAttendees}
							</span>
							<span className="text-[10px] text-ink-muted">Places</span>
						</div>
					</div>

					<div className="min-w-0 flex-1 space-y-2 text-xs">
						{statusSlices.map((slice) => (
							<div key={slice.label} className="flex items-center justify-between gap-2">
								<span className="inline-flex items-center gap-2 text-ink">
									<span
										style={{ backgroundColor: slice.color }}
										className="size-2.5 shrink-0 rounded-full"
										aria-hidden="true"
									/>
									{slice.label}
								</span>
								<span className="font-semibold tabular-nums text-ink">{slice.count}</span>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* 2. Enquiries by Audience Horizontal Bar Chart */}
			<section className="rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-4">
				<div className="flex items-start justify-between gap-2">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Inbox Mix
						</p>
						<h2 className="mt-1 text-lg font-medium text-ink">Enquiries by Audience</h2>
					</div>
					<Link
						href="/admin/submissions"
						className="text-xs font-medium text-brand-teal hover:underline"
					>
						Inbox &rarr;
					</Link>
				</div>

				<div className="mt-5 space-y-3.5">
					{enquiryBars.map((bar) => {
						const widthPct =
							bar.value > 0 ? Math.max(8, Math.round((bar.value / maxEnquiry) * 100)) : 0;
						return (
							<div key={bar.label} className="space-y-1">
								<div className="flex items-center justify-between text-xs">
									<span className="font-medium text-ink">{bar.label}</span>
									<span className="tabular-nums text-ink-muted">{bar.value}</span>
								</div>
								<div className="h-2 w-full overflow-hidden rounded-full bg-smoke">
									<div
										style={{ width: `${widthPct}%` }}
										className={cn("h-full rounded-full transition-all", bar.barClass)}
									/>
								</div>
							</div>
						);
					})}
				</div>
			</section>

			{/* 3. Seat Utilization by Programme / Event */}
			<section className="rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-4">
				<p className="text-xs font-semibold tracking-widest text-brand-gold uppercase">
					Capacity Health
				</p>
				<h2 className="mt-1 text-lg font-medium text-ink">Top Session Fill Rates</h2>

				{capacityItems.length === 0 ? (
					<p className="mt-5 text-xs text-ink-muted">
						Published sessions and seat utilization appear here once configured.
					</p>
				) : (
					<div className="mt-5 space-y-3.5">
						{capacityItems.map((item) => (
							<Link key={item.id} href={item.href} className="group block space-y-1">
								<div className="flex items-center justify-between gap-2 text-xs">
									<span className="truncate font-medium text-ink group-hover:text-brand-teal">
										{item.title}
									</span>
									<span className="shrink-0 tabular-nums text-ink-muted">
										{item.confirmedSeats}
										{item.capacity ? `/${item.capacity}` : ""}
									</span>
								</div>
								<div className="h-2 w-full overflow-hidden rounded-full bg-smoke">
									<div
										style={{
											width: `${item.capacity ? item.fillPct : item.confirmedSeats > 0 ? 35 : 0}%`,
										}}
										className={cn(
											"h-full rounded-full transition-all",
											item.fillPct >= 90
												? "bg-brand-coral"
												: item.kind === "Programme"
													? "bg-brand-plum"
													: "bg-brand-teal",
										)}
									/>
								</div>
							</Link>
						))}
					</div>
				)}
			</section>
		</div>
	);
}
