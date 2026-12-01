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
import type { EventRecord } from "@/db/schema/events";
import { readJsonSafe } from "@/lib/admin/http";
import type { AdminRole } from "@/lib/security/auth-guard";
import { CreateEventModal } from "./CreateEventModal";

export interface EventSummaryRow extends EventRecord {
	confirmedCount: number;
}

export function EventsListClient({
	initialEvents,
	role,
}: {
	initialEvents: EventSummaryRow[];
	role: AdminRole;
}) {
	const router = useRouter();
	const [rows, setRows] = useState(initialEvents);
	const [modalOpen, setModalOpen] = useState(false);

	async function handleDelete(item: EventSummaryRow) {
		try {
			const res = await fetch(`/api/admin/events/${item.id}`, { method: "DELETE" });
			const json = await readJsonSafe<{ ok?: boolean; error?: string }>(res);
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to delete event.");
				return;
			}
			setRows((prev) => prev.filter((r) => r.id !== item.id));
			toast.success(`Deleted "${item.title}".`);
			router.refresh();
		} catch {
			toast.error("Network error while deleting event.");
		}
	}

	const columns: AdminDataTableColumn<EventSummaryRow>[] = [
		{
			id: "title",
			header: "Event",
			accessor: (row) => `${row.title} ${row.venueName}`,
			renderCell: (row) => (
				<div>
					<Link
						href={`/admin/events/${row.id}`}
						className="font-semibold text-ink hover:text-brand-teal"
					>
						{row.title}
					</Link>
					<p className="text-xs text-ink-muted">
						<span suppressHydrationWarning>
							{new Date(row.startAt).toLocaleDateString("en-GB", {
								day: "numeric",
								month: "short",
								year: "numeric",
							})}
						</span>{" "}
						· {row.venueName}
					</p>
				</div>
			),
		},
		{
			id: "capacity",
			header: "Bookings",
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
							? "inline-flex rounded-full bg-brand-teal/15 px-2.5 py-0.5 text-xs font-semibold capitalize text-brand-teal"
							: row.status === "cancelled"
								? "inline-flex rounded-full bg-brand-coral/15 px-2.5 py-0.5 text-xs font-semibold capitalize text-brand-coral"
								: "inline-flex rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-xs font-semibold capitalize text-ink"
					}
				>
					{row.status}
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
						href: `/admin/events/${row.id}`,
					},
				];
				if (row.status === "published") {
					items.push({
						id: "view",
						label: "View Public Page",
						icon: <ExternalLink className="size-3.5" aria-hidden="true" />,
						href: `/events/${row.slug}`,
						external: true,
					});
				}
				if (role === "admin") {
					items.push({
						id: "delete",
						label: "Delete Event",
						icon: <Trash2 className="size-3.5" aria-hidden="true" />,
						onClick: () => void handleDelete(row),
						destructive: true,
						confirm: {
							title: `Delete "${row.title}"?`,
							description:
								"This permanently deletes the event, its custom registration questions, and bookings.",
							confirmLabel: "Delete Event",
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
						Events &amp; Sessions
					</p>
					<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
						Upcoming Events
					</h1>
					<p className="mt-1 text-sm text-ink-muted">
						Manage dates, seat caps, dynamic registration questions, check-ins, and bulk family
						emails.
					</p>
				</div>
				<button
					type="button"
					onClick={() => setModalOpen(true)}
					className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white shadow-2xs hover:opacity-90"
				>
					<Plus className="size-4" aria-hidden="true" />
					Create Event
				</button>
			</div>

			<AdminDataTable
				title="All Events"
				rows={rows}
				columns={columns}
				searchPlaceholder="Search event title or venue..."
				statusFilterOptions={["published", "draft", "cancelled"]}
				getRowStatus={(row) => row.status}
				csvFilename="mlfcic-events.csv"
			/>

			<CreateEventModal open={modalOpen} onClose={() => setModalOpen(false)} />
		</div>
	);
}
