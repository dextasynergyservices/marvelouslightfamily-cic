"use client";

import { Archive, CheckCircle2, Eye, Loader2, Save, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { AdminDataTable, type AdminDataTableColumn } from "@/components/admin/AdminDataTable";
import {
	type AdminRowActionItem,
	AdminRowActionsMenu,
} from "@/components/admin/AdminRowActionsMenu";
import {
	ADMIN_INPUT_CLASS,
	ADMIN_TEXTAREA_CLASS,
} from "@/components/admin/SectionEditors/EditorPrimitives";
import type { ContactSubmission } from "@/db/schema/events";
import { readJsonSafe } from "@/lib/admin/http";
import type { AdminRole } from "@/lib/security/auth-guard";
import { cn } from "@/lib/utils";

export interface SubmissionRow extends Omit<ContactSubmission, "submittedAt"> {
	submittedAt: string;
}

export function SubmissionsInboxClient({
	initialSubmissions,
	role,
}: {
	initialSubmissions: SubmissionRow[];
	role: AdminRole;
}) {
	const router = useRouter();
	const [rows, setRows] = useState(initialSubmissions);
	const [selected, setSelected] = useState<SubmissionRow | null>(null);
	const [statusInput, setStatusInput] = useState<SubmissionRow["status"]>("new");
	const [notesInput, setNotesInput] = useState("");
	const [saving, setSaving] = useState(false);

	function openDetail(row: SubmissionRow) {
		setSelected(row);
		setStatusInput(row.status);
		setNotesInput(row.staffNotes ?? "");
	}

	async function quickUpdateStatus(row: SubmissionRow, status: SubmissionRow["status"]) {
		try {
			const res = await fetch(`/api/admin/submissions/${row.id}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ status, staffNotes: row.staffNotes }),
			});
			const json = await readJsonSafe<{ error?: string }>(res);
			if (!res.ok) {
				toast.error(json?.error ?? "Unable to update submission.");
				return;
			}
			setRows((prev) => prev.map((item) => (item.id === row.id ? { ...item, status } : item)));
			toast.success(`Submission marked ${status.replace("_", " ")}.`);
			router.refresh();
		} catch {
			toast.error("Network error while updating submission.");
		}
	}

	async function handleDelete(row: SubmissionRow) {
		try {
			const res = await fetch(`/api/admin/submissions/${row.id}`, { method: "DELETE" });
			const json = await readJsonSafe<{ error?: string }>(res);
			if (!res.ok) {
				toast.error(json?.error ?? "Unable to delete submission.");
				return;
			}
			setRows((prev) => prev.filter((item) => item.id !== row.id));
			toast.success("Submission deleted.");
			router.refresh();
		} catch {
			toast.error("Network error while deleting submission.");
		}
	}

	async function handleSaveModal(e: FormEvent) {
		e.preventDefault();
		if (!selected) {
			return;
		}
		setSaving(true);
		try {
			const res = await fetch(`/api/admin/submissions/${selected.id}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ status: statusInput, staffNotes: notesInput || null }),
			});
			const json = await readJsonSafe<{ error?: string }>(res);
			if (!res.ok) {
				toast.error(json?.error ?? "Unable to save notes.");
				return;
			}
			setRows((prev) =>
				prev.map((item) =>
					item.id === selected.id
						? { ...item, status: statusInput, staffNotes: notesInput || null }
						: item,
				),
			);
			setSelected(null);
			toast.success("Submission updated.");
			router.refresh();
		} catch {
			toast.error("Network error while saving notes.");
		} finally {
			setSaving(false);
		}
	}

	const columns: AdminDataTableColumn<SubmissionRow>[] = [
		{
			id: "name",
			header: "Enquirer",
			accessor: (row) => `${row.name} ${row.email} ${row.organisation ?? ""}`,
			renderCell: (row) => (
				<div>
					<button
						type="button"
						onClick={() => openDetail(row)}
						className="text-left font-semibold text-ink hover:text-brand-teal"
					>
						{row.name}
					</button>
					<p className="text-xs text-ink-muted">{row.email}</p>
				</div>
			),
		},
		{
			id: "enquiryType",
			header: "Type",
			accessor: (row) => row.enquiryType,
			renderCell: (row) => (
				<span className="inline-flex rounded-full bg-smoke px-2.5 py-0.5 text-xs font-medium capitalize text-ink/80">
					{row.enquiryType.replace("_", " ")}
				</span>
			),
		},
		{
			id: "message",
			header: "Message",
			accessor: (row) => row.message,
			renderCell: (row) => (
				<p className="line-clamp-2 max-w-xs text-xs text-ink-muted">{row.message}</p>
			),
		},
		{
			id: "status",
			header: "Status",
			accessor: (row) => row.status,
			renderCell: (row) => (
				<span
					className={cn(
						"inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
						row.status === "new"
							? "bg-brand-coral/15 text-brand-coral"
							: row.status === "replied"
								? "bg-brand-teal/15 text-brand-teal"
								: row.status === "in_review"
									? "bg-brand-gold/25 text-ink"
									: "bg-smoke text-ink-muted",
					)}
				>
					{row.status.replace("_", " ")}
				</span>
			),
		},
		{
			id: "actions",
			header: "Actions",
			enableSorting: false,
			accessor: (row) => row.id,
			renderCell: (row) => {
				const items: AdminRowActionItem[] = [
					{
						id: "inspect",
						label: "Read & Add Staff Notes",
						icon: <Eye className="size-3.5" aria-hidden="true" />,
						onClick: () => openDetail(row),
					},
					{
						id: "replied",
						label: "Mark Replied",
						icon: <CheckCircle2 className="size-3.5" aria-hidden="true" />,
						onClick: () => void quickUpdateStatus(row, "replied"),
					},
					{
						id: "archive",
						label: "Archive",
						icon: <Archive className="size-3.5" aria-hidden="true" />,
						onClick: () => void quickUpdateStatus(row, "archived"),
					},
				];
				if (role === "admin") {
					items.push({
						id: "delete",
						label: "Delete Submission",
						icon: <Trash2 className="size-3.5" aria-hidden="true" />,
						onClick: () => void handleDelete(row),
						destructive: true,
						confirm: {
							title: `Delete enquiry from ${row.name}?`,
							description: "This permanently removes this contact submission and its staff notes.",
							confirmLabel: "Delete Enquiry",
						},
					});
				}
				return <AdminRowActionsMenu label={`Actions for ${row.name}`} items={items} />;
			},
		},
	];

	return (
		<div className="space-y-6">
			<div className="rounded-[24px] bg-white p-6 shadow-2xs">
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Contact Inbox
				</p>
				<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
					Family &amp; Partner Enquiries
				</h1>
				<p className="mt-1 text-sm text-ink-muted">
					Track incoming Contact form enquiries, log private staff follow-up notes, and export CSV.
				</p>
			</div>

			<AdminDataTable
				title="All Contact Submissions"
				rows={rows}
				columns={columns}
				searchPlaceholder="Search enquirer, email, or message..."
				statusFilterOptions={["new", "in_review", "replied", "archived"]}
				getRowStatus={(row) => row.status}
				csvFilename="mlfcic-contact-submissions.csv"
			/>

			{selected ? (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
					role="dialog"
					aria-modal="true"
					aria-labelledby="submission-modal-title"
				>
					<div className="w-full max-w-xl rounded-[24px] bg-white p-6 shadow-2xl sm:p-8">
						<div className="flex items-start justify-between gap-4">
							<div>
								<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
									{selected.enquiryType.replace("_", " ")} Enquiry
								</p>
								<h2 id="submission-modal-title" className="mt-1 text-xl font-normal text-ink">
									{selected.name}
								</h2>
								<p className="text-xs text-ink-muted">
									{selected.email}
									{selected.phone ? ` · ${selected.phone}` : ""}
									{selected.organisation ? ` · ${selected.organisation}` : ""}
								</p>
							</div>
							<button
								type="button"
								onClick={() => setSelected(null)}
								className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-smoke text-ink-muted"
							>
								<X className="size-4" aria-hidden="true" />
							</button>
						</div>

						<div className="mt-4 rounded-[16px] bg-smoke/70 p-4 text-sm leading-relaxed text-ink">
							{selected.message}
						</div>

						<form onSubmit={handleSaveModal} className="mt-5 space-y-4">
							<div>
								<span className="mb-1.5 block text-xs font-semibold text-ink/80 uppercase">
									Status
								</span>
								<select
									value={statusInput}
									onChange={(e) => setStatusInput(e.target.value as SubmissionRow["status"])}
									className={ADMIN_INPUT_CLASS}
								>
									<option value="new">New</option>
									<option value="in_review">In Review</option>
									<option value="replied">Replied</option>
									<option value="archived">Archived</option>
								</select>
							</div>
							<div>
								<span className="mb-1.5 block text-xs font-semibold text-ink/80 uppercase">
									Private Staff Follow-Up Notes
								</span>
								<textarea
									rows={3}
									value={notesInput}
									onChange={(e) => setNotesInput(e.target.value)}
									className={ADMIN_TEXTAREA_CLASS}
									placeholder="Internal notes (not shared with enquirer)"
								/>
							</div>
							<div className="flex justify-end gap-2">
								<button
									type="button"
									onClick={() => setSelected(null)}
									className="rounded-full border border-ink/15 px-5 py-2 text-xs font-medium text-ink"
								>
									Close
								</button>
								<button
									type="submit"
									disabled={saving}
									className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-5 py-2 text-xs font-semibold text-white"
								>
									{saving ? (
										<Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
									) : (
										<Save className="size-3.5" aria-hidden="true" />
									)}
									Save Update
								</button>
							</div>
						</form>
					</div>
				</div>
			) : null}
		</div>
	);
}
