"use client";

import { CheckCircle2, Clock, Download, Mail, Search, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
	type AdminRowActionItem,
	AdminRowActionsMenu,
} from "@/components/admin/AdminRowActionsMenu";
import type { RegistrationAnswers } from "@/db/schema/events";
import { buildCsvString, downloadCsvFile } from "@/lib/admin/csv";
import { cn } from "@/lib/utils";
import { RegistrantEmailModal } from "./RegistrantEmailModal";

export interface RegistrationRowItem {
	id: string;
	registrationCode: string;
	primaryName: string;
	primaryEmail: string;
	primaryPhone: string | null;
	attendeeCount: number;
	answersJson: RegistrationAnswers;
	status: "confirmed" | "waitlisted" | "cancelled" | "attended";
	submittedAt: string;
}

export function RegistrationsTable({
	contextTitle,
	registrationsEndpoint,
	emailEndpoint,
	csvFilename,
	defaultFolder,
	formFields,
	initialRegistrations,
}: {
	contextTitle: string;
	registrationsEndpoint: string;
	emailEndpoint: string;
	csvFilename: string;
	defaultFolder: "mlfcic/events" | "mlfcic/programmes";
	formFields: Array<{ fieldKey: string; label: string }>;
	initialRegistrations: RegistrationRowItem[];
}) {
	const router = useRouter();
	const [rows, setRows] = useState(initialRegistrations);
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
	const [emailModalOpen, setEmailModalOpen] = useState(false);

	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase();
		return rows.filter((row) => {
			if (statusFilter !== "all" && row.status !== statusFilter) {
				return false;
			}
			if (!q) {
				return true;
			}
			const baseText =
				`${row.registrationCode} ${row.primaryName} ${row.primaryEmail}`.toLowerCase();
			if (baseText.includes(q)) {
				return true;
			}
			return Object.values(row.answersJson ?? {}).some((val) =>
				String(val ?? "")
					.toLowerCase()
					.includes(q),
			);
		});
	}, [rows, search, statusFilter]);

	const selectedRecipients = rows.filter((r) => selectedIds.has(r.id));

	async function updateStatus(registrationId: string, status: RegistrationRowItem["status"]) {
		try {
			const res = await fetch(registrationsEndpoint, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ registrationId, status }),
			});
			const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to update status.");
				return;
			}
			setRows((prev) => prev.map((row) => (row.id === registrationId ? { ...row, status } : row)));
			toast.success(`Marked registration as ${status}.`);
			router.refresh();
		} catch {
			toast.error("Network error while updating status.");
		}
	}

	function handleExportCsv() {
		const headers = [
			"Code",
			"Primary Name",
			"Email",
			"Phone",
			"Attendees",
			"Status",
			...formFields.map((f) => f.label),
			"Submitted At",
		];
		const matrix = filtered.map((row) => [
			row.registrationCode,
			row.primaryName,
			row.primaryEmail,
			row.primaryPhone ?? "",
			row.attendeeCount,
			row.status,
			...formFields.map((f) => String(row.answersJson?.[f.fieldKey] ?? "")),
			row.submittedAt,
		]);
		downloadCsvFile(csvFilename, buildCsvString(headers, matrix));
	}

	return (
		<div className="space-y-4">
			{/* Action Toolbar */}
			<div className="flex flex-col gap-3 rounded-[24px] bg-white p-5 shadow-2xs">
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex flex-wrap items-center gap-2">
						<div className="relative">
							<Search
								className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/40"
								aria-hidden="true"
							/>
							<input
								type="search"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Search name, code, or answer..."
								aria-label="Search registrations"
								className="h-9 w-64 rounded-full border border-ink/15 bg-smoke/60 pr-4 pl-9 text-xs text-ink focus:border-brand-teal focus:bg-white focus:outline-none"
							/>
						</div>
						<select
							value={statusFilter}
							onChange={(e) => setStatusFilter(e.target.value)}
							aria-label="Filter by status"
							className="h-9 rounded-full border border-ink/15 bg-white px-3 text-xs font-medium text-ink"
						>
							<option value="all">All Statuses</option>
							<option value="confirmed">Confirmed</option>
							<option value="waitlisted">Waitlisted</option>
							<option value="attended">Attended</option>
							<option value="cancelled">Cancelled</option>
						</select>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							disabled={selectedRecipients.length === 0}
							onClick={() => setEmailModalOpen(true)}
							className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-plum px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40"
						>
							<Mail className="size-3.5" aria-hidden="true" />
							Email Selected ({selectedRecipients.length})
						</button>
						<button
							type="button"
							onClick={handleExportCsv}
							className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-teal px-4 text-xs font-semibold text-white hover:bg-brand-teal-dark"
						>
							<Download className="size-3.5" aria-hidden="true" />
							Export CSV
						</button>
					</div>
				</div>

				{/* Bulk Selection Presets */}
				<div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
					<span>Quick select:</span>
					<button
						type="button"
						onClick={() =>
							setSelectedIds(new Set(rows.filter((r) => r.status === "confirmed").map((r) => r.id)))
						}
						className="rounded-full bg-smoke px-3 py-1 font-medium text-ink hover:bg-brand-teal hover:text-white"
					>
						All Confirmed
					</button>
					<button
						type="button"
						onClick={() =>
							setSelectedIds(
								new Set(rows.filter((r) => r.status === "waitlisted").map((r) => r.id)),
							)
						}
						className="rounded-full bg-smoke px-3 py-1 font-medium text-ink hover:bg-brand-gold hover:text-ink"
					>
						All Waitlisted
					</button>
					{selectedIds.size > 0 ? (
						<button
							type="button"
							onClick={() => setSelectedIds(new Set())}
							className="rounded-full px-2.5 py-1 text-brand-coral hover:underline"
						>
							Clear ({selectedIds.size})
						</button>
					) : null}
				</div>
			</div>

			{/* Registrations Data Table */}
			<div className="rounded-[24px] bg-white p-5 shadow-2xs">
				<div className="overflow-x-auto">
					<table className="w-full border-collapse text-left text-xs sm:text-sm">
						<thead>
							<tr className="border-b border-ink/10 text-xs text-ink/55">
								<th className="px-3 py-3">
									<input
										type="checkbox"
										aria-label="Select all filtered registrations"
										checked={filtered.length > 0 && filtered.every((r) => selectedIds.has(r.id))}
										onChange={(e) => {
											if (e.target.checked) {
												setSelectedIds(new Set(filtered.map((r) => r.id)));
											} else {
												setSelectedIds(new Set());
											}
										}}
										className="size-4 accent-brand-teal"
									/>
								</th>
								<th className="px-3 py-3 font-medium">Code</th>
								<th className="px-3 py-3 font-medium">Family / Carer</th>
								<th className="px-3 py-3 font-medium">Attendees</th>
								<th className="px-3 py-3 font-medium">Status</th>
								{formFields.map((field) => (
									<th key={field.fieldKey} className="px-3 py-3 font-medium">
										{field.label}
									</th>
								))}
								<th className="px-3 py-3 font-medium">Actions</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-ink/8">
							{filtered.length === 0 ? (
								<tr>
									<td
										colSpan={6 + formFields.length}
										className="px-3 py-10 text-center text-ink-muted"
									>
										No registrations yet.
									</td>
								</tr>
							) : (
								filtered.map((row) => {
									const isChecked = selectedIds.has(row.id);
									const actions: AdminRowActionItem[] = [
										{
											id: "attended",
											label: "Mark Attended",
											icon: <CheckCircle2 className="size-3.5" aria-hidden="true" />,
											onClick: () => void updateStatus(row.id, "attended"),
										},
										{
											id: "confirm",
											label: "Mark Confirmed",
											icon: <CheckCircle2 className="size-3.5" aria-hidden="true" />,
											onClick: () => void updateStatus(row.id, "confirmed"),
										},
										{
											id: "waitlist",
											label: "Move to Waitlist",
											icon: <Clock className="size-3.5" aria-hidden="true" />,
											onClick: () => void updateStatus(row.id, "waitlisted"),
										},
										{
											id: "email-one",
											label: "Email Registrant",
											icon: <Mail className="size-3.5" aria-hidden="true" />,
											onClick: () => {
												setSelectedIds(new Set([row.id]));
												setEmailModalOpen(true);
											},
										},
										{
											id: "cancel",
											label: "Cancel Registration",
											icon: <XCircle className="size-3.5" aria-hidden="true" />,
											onClick: () => void updateStatus(row.id, "cancelled"),
											destructive: true,
											confirm: {
												title: `Cancel booking for ${row.primaryName}?`,
												description: `This marks booking ${row.registrationCode} as cancelled and frees up ${row.attendeeCount} place(s).`,
												confirmLabel: "Cancel Booking",
											},
										},
									];

									return (
										<tr
											key={row.id}
											className={cn("hover:bg-smoke/45", isChecked && "bg-brand-ice-soft")}
										>
											<td className="px-3 py-3">
												<input
													type="checkbox"
													checked={isChecked}
													aria-label={`Select ${row.primaryName}`}
													onChange={(e) => {
														const next = new Set(selectedIds);
														if (e.target.checked) {
															next.add(row.id);
														} else {
															next.delete(row.id);
														}
														setSelectedIds(next);
													}}
													className="size-4 accent-brand-teal"
												/>
											</td>
											<td className="px-3 py-3 font-mono text-xs text-ink-muted">
												{row.registrationCode}
											</td>
											<td className="px-3 py-3">
												<p className="font-medium text-ink">{row.primaryName}</p>
												<p className="text-xs text-ink-muted">{row.primaryEmail}</p>
											</td>
											<td className="px-3 py-3 tabular-nums">{row.attendeeCount}</td>
											<td className="px-3 py-3">
												<span
													className={cn(
														"inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
														row.status === "confirmed" || row.status === "attended"
															? "bg-brand-teal/15 text-brand-teal"
															: row.status === "waitlisted"
																? "bg-brand-gold/25 text-ink"
																: "bg-brand-coral/15 text-brand-coral",
													)}
												>
													{row.status}
												</span>
											</td>
											{formFields.map((field) => (
												<td key={field.fieldKey} className="px-3 py-3 text-xs text-ink-muted">
													{String(row.answersJson?.[field.fieldKey] ?? "—")}
												</td>
											))}
											<td className="px-3 py-3">
												<AdminRowActionsMenu
													label={`Actions for ${row.primaryName}`}
													items={actions}
												/>
											</td>
										</tr>
									);
								})
							)}
						</tbody>
					</table>
				</div>
			</div>

			<RegistrantEmailModal
				open={emailModalOpen}
				endpointUrl={emailEndpoint}
				contextTitle={contextTitle}
				selectedRecipients={selectedRecipients}
				defaultFolder={defaultFolder}
				onClose={() => setEmailModalOpen(false)}
				onSent={() => setSelectedIds(new Set())}
			/>
		</div>
	);
}
