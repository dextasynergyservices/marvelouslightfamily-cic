"use client";

import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AdminDataTable, type AdminDataTableColumn } from "@/components/admin/AdminDataTable";
import {
	type AdminRowActionItem,
	AdminRowActionsMenu,
} from "@/components/admin/AdminRowActionsMenu";
import type { Programme } from "@/db/schema/content";
import { readJsonSafe } from "@/lib/admin/http";
import type { AdminRole } from "@/lib/security/auth-guard";
import { CreateProgrammeModal } from "./CreateProgrammeModal";

export interface ProgrammeSummaryRow extends Programme {
	confirmedCount: number;
}

export function ProgrammesListClient({
	initialProgrammes,
	role,
}: {
	initialProgrammes: ProgrammeSummaryRow[];
	role: AdminRole;
}) {
	const router = useRouter();
	const [rows, setRows] = useState(initialProgrammes);
	const [modalOpen, setModalOpen] = useState(false);

	async function handleDelete(item: ProgrammeSummaryRow) {
		try {
			const res = await fetch(`/api/admin/programmes/${item.id}`, { method: "DELETE" });
			const json = await readJsonSafe<{ ok?: boolean; error?: string }>(res);
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to delete programme.");
				return;
			}
			setRows((prev) => prev.filter((r) => r.id !== item.id));
			toast.success(`Deleted "${item.title}".`);
			router.refresh();
		} catch {
			toast.error("Network error while deleting programme.");
		}
	}

	const columns: AdminDataTableColumn<ProgrammeSummaryRow>[] = [
		{
			id: "title",
			header: "Programme",
			accessor: (row) => `${row.title} ${row.scheduleText}`,
			renderCell: (row) => (
				<div>
					<Link
						href={`/admin/programmes/${row.id}`}
						className="font-semibold text-ink hover:text-brand-teal"
					>
						{row.title}
					</Link>
					<p className="text-xs text-ink-muted">
						{row.scheduleText} · {row.ageRange}
					</p>
				</div>
			),
		},
		{
			id: "capacity",
			header: "Registrations",
			accessor: (row) => row.confirmedCount,
			renderCell: (row) => (
				<span className="tabular-nums text-xs text-ink-muted">
					{row.confirmedCount}
					{row.capacity ? ` / ${row.capacity} seats` : " registered"}
				</span>
			),
		},
		{
			id: "status",
			header: "Status",
			accessor: (row) => row.status,
			renderCell: (row) => (
				<span
					className={
						row.status === "published"
							? "inline-flex rounded-full bg-brand-teal/15 px-2.5 py-0.5 text-xs font-semibold text-brand-teal"
							: "inline-flex rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-xs font-semibold text-ink"
					}
				>
					{row.status === "published" ? "Published" : "Draft"}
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
						id: "workspace",
						label: "Manage & Form Builder",
						icon: <Pencil className="size-3.5" aria-hidden="true" />,
						href: `/admin/programmes/${row.id}`,
					},
				];
				if (row.status === "published") {
					items.push({
						id: "view",
						label: "View Public Page",
						icon: <ExternalLink className="size-3.5" aria-hidden="true" />,
						href: `/programmes/${row.slug}`,
						external: true,
					});
				}
				if (role === "admin") {
					items.push({
						id: "delete",
						label: "Delete Programme",
						icon: <Trash2 className="size-3.5" aria-hidden="true" />,
						onClick: () => void handleDelete(row),
						destructive: true,
						confirm: {
							title: `Delete "${row.title}"?`,
							description:
								"This permanently deletes the programme, its custom form fields, and all linked registrations.",
							confirmLabel: "Delete Programme",
						},
					});
				}
				return <AdminRowActionsMenu label={`Actions for ${row.title}`} items={items} />;
			},
		},
	];

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 rounded-[24px] bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						Ongoing Programmes
					</p>
					<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
						Programmes &amp; Weekly Hubs
					</h1>
					<p className="mt-1 text-sm text-ink-muted">
						Configure programme details, dynamic registration fields, seats, and family updates.
					</p>
				</div>
				<button
					type="button"
					onClick={() => setModalOpen(true)}
					className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white shadow-2xs hover:opacity-90"
				>
					<Plus className="size-4" aria-hidden="true" />
					Add Programme
				</button>
			</div>

			<AdminDataTable
				title="All Programmes"
				rows={rows}
				columns={columns}
				searchPlaceholder="Search programme title or schedule..."
				statusFilterOptions={["published", "draft"]}
				getRowStatus={(row) => row.status}
				csvFilename="mlfcic-programmes.csv"
			/>

			<CreateProgrammeModal open={modalOpen} onClose={() => setModalOpen(false)} />
		</div>
	);
}
