"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatAuditAction, formatAuditEntityType } from "@/lib/admin/audit-format";
import type { AdminDashboardData } from "@/lib/admin/dashboard";

const AUDIT_PAGE_SIZE = 10;

const TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	hour: "2-digit",
	minute: "2-digit",
});

export function RecentActivityPanels({
	registrations,
	auditLogs,
}: {
	registrations: AdminDashboardData["recentRegistrations"];
	auditLogs: AdminDashboardData["recentAuditLogs"];
}) {
	const [auditPage, setAuditPage] = useState(0);
	const totalAuditPages = Math.max(1, Math.ceil(auditLogs.length / AUDIT_PAGE_SIZE));
	const safePage = Math.min(auditPage, totalAuditPages - 1);
	const pagedLogs = auditLogs.slice(
		safePage * AUDIT_PAGE_SIZE,
		safePage * AUDIT_PAGE_SIZE + AUDIT_PAGE_SIZE,
	);

	return (
		<div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
			<section className="rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-6">
				<div className="flex items-center justify-between gap-3">
					<h2 className="text-lg font-medium text-ink">Recent Registrations</h2>
					<Link
						href="/admin/events"
						className="text-xs font-medium text-brand-teal hover:underline"
					>
						Manage Bookings &rarr;
					</Link>
				</div>

				{registrations.length === 0 ? (
					<p className="mt-6 text-sm text-ink-muted">
						No event or programme registrations recorded yet.
					</p>
				) : (
					<div className="mt-4 divide-y divide-ink/8">
						{registrations.map((reg) => (
							<div
								key={reg.id}
								className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm"
							>
								<div>
									<p className="font-medium text-ink">{reg.primaryName}</p>
									<p className="text-xs text-ink-muted">
										{reg.kind} &bull; {reg.registrationCode} &bull; {reg.attendeeCount} place(s)
									</p>
								</div>
								<div className="text-right">
									<span className="inline-block rounded-full bg-brand-ice px-2.5 py-0.5 text-[11px] font-semibold text-brand-teal-dark capitalize">
										{reg.status}
									</span>
									<p className="mt-1 text-[11px] text-ink/50" suppressHydrationWarning>
										{TIME_FORMATTER.format(new Date(reg.submittedAt))}
									</p>
								</div>
							</div>
						))}
					</div>
				)}
			</section>

			<section className="flex flex-col justify-between rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-6">
				<div>
					<div className="flex items-center justify-between gap-3">
						<h2 className="text-lg font-medium text-ink">Recent Security &amp; Audit Log</h2>
						<span className="text-xs text-ink-muted tabular-nums">{auditLogs.length} events</span>
					</div>

					{pagedLogs.length === 0 ? (
						<p className="mt-6 text-sm text-ink-muted">
							Audit events appear here as staff manage content.
						</p>
					) : (
						<div className="mt-4 divide-y divide-ink/8">
							{pagedLogs.map((log) => (
								<div key={log.id} className="flex items-start justify-between gap-3 py-3 text-xs">
									<div className="min-w-0">
										<p className="truncate font-semibold text-ink">
											{formatAuditAction(log.action)}
										</p>
										<p className="mt-0.5 truncate text-ink-muted">
											{log.actorEmail} &bull; {formatAuditEntityType(log.entityType)}
										</p>
									</div>
									<span className="shrink-0 text-ink/45" suppressHydrationWarning>
										{TIME_FORMATTER.format(new Date(log.createdAt))}
									</span>
								</div>
							))}
						</div>
					)}
				</div>

				{auditLogs.length > 0 ? (
					<div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-4 text-xs text-ink-muted">
						<span>
							Page {safePage + 1} of {totalAuditPages} (10 per page)
						</span>
						<div className="flex items-center gap-2">
							<button
								type="button"
								disabled={safePage === 0}
								onClick={() => setAuditPage((p) => Math.max(0, p - 1))}
								aria-label="Previous audit log page"
								className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-3 py-1.5 font-medium text-ink hover:bg-smoke disabled:opacity-40"
							>
								<ChevronLeft className="size-3.5" aria-hidden="true" />
								Prev
							</button>
							<button
								type="button"
								disabled={safePage >= totalAuditPages - 1}
								onClick={() => setAuditPage((p) => Math.min(totalAuditPages - 1, p + 1))}
								aria-label="Next audit log page"
								className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-3 py-1.5 font-medium text-ink hover:bg-smoke disabled:opacity-40"
							>
								Next
								<ChevronRight className="size-3.5" aria-hidden="true" />
							</button>
						</div>
					</div>
				) : null}
			</section>
		</div>
	);
}
