"use client";

import { ExternalLink, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AdminDataTable, type AdminDataTableColumn } from "@/components/admin/AdminDataTable";
import {
	type AdminRowActionItem,
	AdminRowActionsMenu,
} from "@/components/admin/AdminRowActionsMenu";
import { readJsonSafe } from "@/lib/admin/http";
import type { AdminPageListItem } from "@/lib/admin/pages";
import type { AdminRole } from "@/lib/security/auth-guard";
import { CreateCustomPageModal } from "./CreateCustomPageModal";

export function PagesDirectoryClient({
	initialPages,
	role,
}: {
	initialPages: AdminPageListItem[];
	role: AdminRole;
}) {
	const router = useRouter();
	const [pages, setPages] = useState(initialPages);
	const [modalOpen, setModalOpen] = useState(false);

	async function handleDeleteCustomPage(page: AdminPageListItem) {
		if (page.pageType !== "custom") {
			return;
		}
		try {
			const res = await fetch(`/api/admin/pages/${encodeURIComponent(page.slug)}`, {
				method: "DELETE",
			});
			const json = await readJsonSafe<{ ok?: boolean; error?: string }>(res);
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to delete custom page.");
				return;
			}
			setPages((prev) => prev.filter((item) => item.id !== page.id));
			toast.success(`Deleted "/${page.slug}".`);
			router.refresh();
		} catch {
			toast.error("Network error while deleting custom page.");
		}
	}

	const columns: AdminDataTableColumn<AdminPageListItem>[] = [
		{
			id: "title",
			header: "Page",
			accessor: (row) => `${row.title} /${row.slug === "home" ? "" : row.slug}`,
			renderCell: (row) => (
				<div>
					<Link
						href={`/admin/pages/${row.slug}`}
						className="font-semibold text-ink hover:text-brand-teal"
					>
						{row.title}
					</Link>
					<p className="font-mono text-xs text-ink-muted">
						{row.slug === "home" ? "/" : `/${row.slug}`}
					</p>
				</div>
			),
		},
		{
			id: "pageType",
			header: "Type",
			accessor: (row) => row.pageType,
			renderCell: (row) => (
				<span className="inline-flex rounded-full bg-smoke px-2.5 py-0.5 text-xs font-medium capitalize text-ink/80">
					{row.pageType}
				</span>
			),
		},
		{
			id: "status",
			header: "Publish State",
			accessor: (row) => (row.hasUnpublishedDrafts ? `${row.status} (pending edits)` : row.status),
			renderCell: (row) => (
				<div className="flex flex-wrap items-center gap-1.5">
					<span
						className={
							row.status === "published"
								? "inline-flex rounded-full bg-brand-teal/15 px-2.5 py-0.5 text-xs font-semibold text-brand-teal"
								: "inline-flex rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-xs font-semibold text-ink"
						}
					>
						{row.status === "published" ? "Published" : "Draft"}
					</span>
					{row.hasUnpublishedDrafts ? (
						<span className="inline-flex rounded-full bg-brand-plum/15 px-2.5 py-0.5 text-[11px] font-medium text-brand-plum">
							Unpublished Edits
						</span>
					) : null}
				</div>
			),
		},
		{
			id: "sectionCount",
			header: "Sections",
			accessor: (row) => row.sectionCount,
			renderCell: (row) => (
				<span className="tabular-nums text-ink-muted">{row.sectionCount} sections</span>
			),
		},
		{
			id: "actions",
			header: "Actions",
			enableSorting: false,
			accessor: (row) => row.slug,
			renderCell: (row) => {
				const livePath = row.slug === "home" ? "/" : `/${row.slug}`;
				const menuItems: AdminRowActionItem[] = [
					{
						id: "studio",
						label: "Open Studio",
						icon: <Pencil className="size-3.5" aria-hidden="true" />,
						href: `/admin/pages/${row.slug}`,
					},
					{
						id: "preview",
						label: "Preview Draft",
						icon: <Eye className="size-3.5" aria-hidden="true" />,
						href: `/preview/${row.slug}`,
						external: true,
					},
				];

				if (row.status === "published") {
					menuItems.push({
						id: "live",
						label: "View Live Page",
						icon: <ExternalLink className="size-3.5" aria-hidden="true" />,
						href: livePath,
						external: true,
					});
				}

				if (role === "admin" && row.pageType === "custom") {
					menuItems.push({
						id: "delete",
						label: "Delete Custom Page",
						icon: <Trash2 className="size-3.5" aria-hidden="true" />,
						onClick: () => void handleDeleteCustomPage(row),
						destructive: true,
						confirm: {
							title: `Delete "${row.title}"?`,
							description: `This permanently deletes custom page "/${row.slug}" and all of its sections.`,
							confirmLabel: "Delete Page",
						},
					});
				}

				return <AdminRowActionsMenu label={`Actions for ${row.title}`} items={menuItems} />;
			},
		},
	];

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 rounded-[24px] bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						Universal Page &amp; Section Studio
					</p>
					<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
						Website Pages
					</h1>
					<p className="mt-1 text-sm text-ink-muted">
						Edit any page section in safe Draft mode, inspect it live on Preview, then publish
						instantly.
					</p>
				</div>
				<button
					type="button"
					onClick={() => setModalOpen(true)}
					className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white shadow-2xs hover:opacity-90"
				>
					<Plus className="size-4" aria-hidden="true" />
					Create Custom Page
				</button>
			</div>

			<AdminDataTable
				title="All Managed Pages"
				rows={pages}
				columns={columns}
				searchPlaceholder="Search page title or URL slug..."
				statusFilterOptions={["published", "draft"]}
				getRowStatus={(row) => row.status}
				csvFilename="mlfcic-pages-inventory.csv"
			/>

			<CreateCustomPageModal open={modalOpen} onClose={() => setModalOpen(false)} />
		</div>
	);
}
