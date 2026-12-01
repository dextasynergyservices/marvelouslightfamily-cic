"use client";

import { useState } from "react";
import type { MonthlyMetricBucket } from "@/lib/admin/dashboard";
import { cn } from "@/lib/utils";

export function RegistrationsHistogramCard({ buckets }: { buckets: MonthlyMetricBucket[] }) {
	const [activeMonthKey, setActiveMonthKey] = useState<string>(
		buckets[buckets.length - 1]?.monthKey ?? "",
	);

	const maxSingleValue = Math.max(
		1,
		...buckets.flatMap((b) => [b.eventRegistrations, b.programmeRegistrations, b.enquiries]),
	);

	const totalEvents = buckets.reduce((sum, b) => sum + b.eventRegistrations, 0);
	const totalProgrammes = buckets.reduce((sum, b) => sum + b.programmeRegistrations, 0);
	const totalEnquiries = buckets.reduce((sum, b) => sum + b.enquiries, 0);
	const focusedBucket =
		buckets.find((b) => b.monthKey === activeMonthKey) ?? buckets[buckets.length - 1];

	return (
		<section className="rounded-[24px] bg-white p-6 shadow-2xs sm:p-7">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						6-Month Activity Histogram
					</p>
					<h2 className="mt-1 text-lg font-medium text-ink">
						Registrations &amp; Family Enquiries Trend
					</h2>
				</div>

				{/* Brand Palette Legend + Totals */}
				<div className="flex flex-wrap items-center gap-4 text-xs">
					<span className="inline-flex items-center gap-1.5 text-ink">
						<span className="size-2.5 rounded-full bg-brand-teal" aria-hidden="true" />
						Events (<strong className="tabular-nums">{totalEvents}</strong>)
					</span>
					<span className="inline-flex items-center gap-1.5 text-ink">
						<span className="size-2.5 rounded-full bg-brand-plum" aria-hidden="true" />
						Programmes (<strong className="tabular-nums">{totalProgrammes}</strong>)
					</span>
					<span className="inline-flex items-center gap-1.5 text-ink">
						<span className="size-2.5 rounded-full bg-brand-gold" aria-hidden="true" />
						Enquiries (<strong className="tabular-nums">{totalEnquiries}</strong>)
					</span>
				</div>
			</div>

			{/* Grouped 6-Month Bar Histogram */}
			<div className="mt-6 grid grid-cols-6 items-end gap-3 sm:gap-5">
				{buckets.map((bucket) => {
					const isSelected = focusedBucket?.monthKey === bucket.monthKey;
					const evtHeight =
						bucket.eventRegistrations > 0
							? Math.max(10, Math.round((bucket.eventRegistrations / maxSingleValue) * 100))
							: 4;
					const progHeight =
						bucket.programmeRegistrations > 0
							? Math.max(10, Math.round((bucket.programmeRegistrations / maxSingleValue) * 100))
							: 4;
					const enqHeight =
						bucket.enquiries > 0
							? Math.max(10, Math.round((bucket.enquiries / maxSingleValue) * 100))
							: 4;

					return (
						<button
							key={bucket.monthKey}
							type="button"
							onMouseEnter={() => setActiveMonthKey(bucket.monthKey)}
							onFocus={() => setActiveMonthKey(bucket.monthKey)}
							onClick={() => setActiveMonthKey(bucket.monthKey)}
							aria-label={`${bucket.monthLabel}: ${bucket.eventRegistrations} event registrations, ${bucket.programmeRegistrations} programme registrations, ${bucket.enquiries} enquiries`}
							className={cn(
								"group flex flex-col items-center rounded-[16px] px-2 pt-3 pb-2 transition-colors",
								isSelected ? "bg-smoke" : "hover:bg-smoke/60",
							)}
						>
							<div className="flex h-36 w-full items-end justify-center gap-1.5 sm:gap-2">
								<div
									style={{ height: `${evtHeight}%` }}
									className={cn(
										"w-2.5 rounded-t-md transition-all sm:w-3.5",
										bucket.eventRegistrations > 0 ? "bg-brand-teal" : "bg-ink/8",
									)}
								/>
								<div
									style={{ height: `${progHeight}%` }}
									className={cn(
										"w-2.5 rounded-t-md transition-all sm:w-3.5",
										bucket.programmeRegistrations > 0 ? "bg-brand-plum" : "bg-ink/8",
									)}
								/>
								<div
									style={{ height: `${enqHeight}%` }}
									className={cn(
										"w-2.5 rounded-t-md transition-all sm:w-3.5",
										bucket.enquiries > 0 ? "bg-brand-gold" : "bg-ink/8",
									)}
								/>
							</div>
							<span className="mt-2.5 text-xs font-medium text-ink-muted group-hover:text-ink">
								{bucket.monthLabel}
							</span>
						</button>
					);
				})}
			</div>

			{/* Selected Month Readout */}
			{focusedBucket ? (
				<div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-smoke/70 px-4 py-2.5 text-xs text-ink-muted">
					<span>
						Focused Month: <strong className="text-ink">{focusedBucket.monthLabel}</strong>
					</span>
					<div className="flex flex-wrap items-center gap-4 tabular-nums">
						<span>
							Event Bookings:{" "}
							<strong className="text-ink">{focusedBucket.eventRegistrations}</strong>
						</span>
						<span>
							Programme Sign-ups:{" "}
							<strong className="text-ink">{focusedBucket.programmeRegistrations}</strong>
						</span>
						<span>
							Enquiries: <strong className="text-ink">{focusedBucket.enquiries}</strong>
						</span>
					</div>
				</div>
			) : null}
		</section>
	);
}
