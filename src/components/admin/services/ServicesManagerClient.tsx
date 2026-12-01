"use client";

import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AdminDataTable, type AdminDataTableColumn } from "@/components/admin/AdminDataTable";
import {
	type AdminRowActionItem,
	AdminRowActionsMenu,
} from "@/components/admin/AdminRowActionsMenu";
import type { Service } from "@/db/schema/content";
import { readJsonSafe } from "@/lib/admin/http";
import type { AdminRole } from "@/lib/security/auth-guard";
import { ServiceEditorModal } from "./ServiceEditorModal";

export function ServicesManagerClient({
	initialServices,
	role,
}: {
	initialServices: Service[];
	role: AdminRole;
}) {
	const router = useRouter();
	const [servicesList, setServicesList] = useState(initialServices);
	const [editing, setEditing] = useState<Service | null>(null);
	const [modalOpen, setModalOpen] = useState(false);

	async function handleDelete(item: Service) {
		try {
			const res = await fetch(`/api/admin/services/${item.id}`, { method: "DELETE" });
			const json = await readJsonSafe<{ ok?: boolean; error?: string }>(res);
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to delete service.");
				return;
			}
			setServicesList((prev) => prev.filter((row) => row.id !== item.id));
			toast.success(`Deleted "${item.title}".`);
			router.refresh();
		} catch {
			toast.error("Network error while deleting service.");
		}
	}

	const columns: AdminDataTableColumn<Service>[] = [
		{
			id: "title",
			header: "Service",
			accessor: (row) => `${row.title} ${row.slug}`,
			renderCell: (row) => (
				<div>
					<button
						type="button"
						onClick={() => {
							setEditing(row);
							setModalOpen(true);
						}}
						className="text-left font-semibold text-ink hover:text-brand-teal"
					>
						{row.title}
					</button>
					<p className="font-mono text-xs text-ink-muted">/services/{row.slug}</p>
				</div>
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
			id: "megamenu",
			header: "Megamenu",
			accessor: (row) => (row.showInMegamenu ? "Visible" : "Hidden"),
			renderCell: (row) => (
				<span className="text-xs text-ink-muted">
					{row.showInMegamenu ? "In Navbar" : "Overview Only"}
				</span>
			),
		},
		{
			id: "sortOrder",
			header: "Order",
			accessor: (row) => row.sortOrder,
		},
		{
			id: "actions",
			header: "Actions",
			enableSorting: false,
			accessor: (row) => row.id,
			renderCell: (row) => {
				const items: AdminRowActionItem[] = [
					{
						id: "edit",
						label: "Edit Service",
						icon: <Pencil className="size-3.5" aria-hidden="true" />,
						onClick: () => {
							setEditing(row);
							setModalOpen(true);
						},
					},
				];
				if (row.status === "published") {
					items.push({
						id: "view",
						label: "View Public Page",
						icon: <ExternalLink className="size-3.5" aria-hidden="true" />,
						href: `/services/${row.slug}`,
						external: true,
					});
				}
				if (role === "admin") {
					items.push({
						id: "delete",
						label: "Delete Service",
						icon: <Trash2 className="size-3.5" aria-hidden="true" />,
						onClick: () => void handleDelete(row),
						destructive: true,
						confirm: {
							title: `Delete "${row.title}"?`,
							description:
								"This permanently removes the service from the public website and navigation.",
							confirmLabel: "Delete Service",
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
						Services Catalog
					</p>
					<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
						Managed Services
					</h1>
					<p className="mt-1 text-sm text-ink-muted">
						Manage service pages, activity pills, Bento inclusions, and megamenu ordering.
					</p>
				</div>
				<button
					type="button"
					onClick={() => {
						setEditing(null);
						setModalOpen(true);
					}}
					className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white shadow-2xs hover:opacity-90"
				>
					<Plus className="size-4" aria-hidden="true" />
					Add Service
				</button>
			</div>

			<AdminDataTable
				title="All Services"
				rows={servicesList}
				columns={columns}
				searchPlaceholder="Search service title or slug..."
				statusFilterOptions={["published", "draft"]}
				getRowStatus={(row) => row.status}
				csvFilename="mlfcic-services.csv"
			/>

			<ServiceEditorModal
				key={editing?.id ?? (modalOpen ? "new-service" : "closed")}
				open={modalOpen}
				initialService={editing}
				onClose={() => setModalOpen(false)}
				onSaved={(saved, isEdit) => {
					setServicesList((prev) =>
						isEdit ? prev.map((row) => (row.id === saved.id ? saved : row)) : [saved, ...prev],
					);
					router.refresh();
				}}
			/>
		</div>
	);
}
