"use client";

import { Check, Copy, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { AdminConfirmDialog } from "@/components/admin/AdminConfirmDialog";
import { CloudinaryPickerModal } from "@/components/admin/CloudinaryPickerModal";
import type { MediaAsset } from "@/db/schema/cms";
import { ALLOWED_CLOUDINARY_FOLDERS } from "@/lib/cloudinary-folders";

export function MediaLibraryClient({ initialAssets }: { initialAssets: MediaAsset[] }) {
	const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
	const [folder, setFolder] = useState<string>("all");
	const [pickerOpen, setPickerOpen] = useState(false);
	const [confirmDeleteItem, setConfirmDeleteItem] = useState<MediaAsset | null>(null);
	const [copiedId, setCopiedId] = useState<string | null>(null);

	async function handleCopyUrl(item: MediaAsset) {
		try {
			await navigator.clipboard.writeText(item.secureUrl);
			setCopiedId(item.id);
			toast.success("Media URL copied to clipboard.");
			setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
		} catch {
			toast.error("Unable to copy URL.");
		}
	}

	async function refreshAssets(nextFolder = folder) {
		const query = nextFolder === "all" ? "" : `?folder=${encodeURIComponent(nextFolder)}`;
		const res = await fetch(`/api/admin/media${query}`);
		if (res.ok) {
			const json = (await res.json()) as { assets: MediaAsset[] };
			setAssets(json.assets ?? []);
		}
	}

	async function handleDelete(id: string) {
		try {
			const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
				method: "DELETE",
			});
			if (!res.ok) {
				toast.error("Unable to delete asset.");
				return;
			}
			toast.success("Asset deleted from Cloudinary & database.");
			setAssets((prev) => prev.filter((a) => a.id !== id));
		} catch {
			toast.error("Network error while deleting asset.");
		}
	}

	const visible = folder === "all" ? assets : assets.filter((item) => item.folder === folder);

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-white p-6 shadow-2xs">
				<div className="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={() => {
							setFolder("all");
							void refreshAssets("all");
						}}
						className={`rounded-full px-4 py-1.5 text-xs font-medium ${
							folder === "all" ? "bg-brand-teal text-white" : "bg-smoke text-ink"
						}`}
					>
						All Folders
					</button>
					{ALLOWED_CLOUDINARY_FOLDERS.map((f) => (
						<button
							key={f}
							type="button"
							onClick={() => {
								setFolder(f);
								void refreshAssets(f);
							}}
							className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
								folder === f ? "bg-brand-teal text-white" : "bg-smoke text-ink"
							}`}
						>
							{f.replace("mlfcic/", "")}
						</button>
					))}
				</div>

				<button
					type="button"
					onClick={() => setPickerOpen(true)}
					className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-teal-dark"
				>
					<Plus className="size-4" aria-hidden="true" />
					<span>Upload New Media</span>
				</button>
			</div>

			{visible.length === 0 ? (
				<div className="rounded-[24px] bg-white p-12 text-center text-sm text-ink-muted shadow-2xs">
					No assets in this folder yet. Click &ldquo;Upload New Media&rdquo; to upload an image,
					video, or PDF.
				</div>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
					{visible.map((item) => (
						<article
							key={item.id}
							className="flex flex-col justify-between overflow-hidden rounded-[20px] bg-white shadow-2xs"
						>
							<div className="relative aspect-[4/3] w-full bg-smoke">
								{item.resourceType === "image" ? (
									<Image
										src={item.secureUrl}
										alt={item.altText}
										fill
										sizes="300px"
										className="object-cover"
									/>
								) : item.resourceType === "video" ? (
									<video
										src={item.secureUrl}
										muted
										playsInline
										controls
										preload="metadata"
										className="size-full object-cover"
									/>
								) : (
									<div className="flex size-full items-center justify-center text-xs font-semibold text-brand-navy uppercase">
										{item.resourceType}
									</div>
								)}
							</div>

							<div className="flex items-start justify-between gap-2 p-4">
								<div className="min-w-0">
									<p className="truncate text-sm font-medium text-ink">{item.altText}</p>
									<p className="mt-0.5 truncate text-xs text-ink-muted">{item.folder}</p>
								</div>
								<div className="flex shrink-0 items-center gap-1">
									<button
										type="button"
										onClick={() => void handleCopyUrl(item)}
										aria-label={`Copy URL for ${item.altText}`}
										title="Copy image URL"
										className="rounded-full p-2 text-ink/55 hover:bg-smoke hover:text-brand-teal"
									>
										{copiedId === item.id ? (
											<Check className="size-4 text-brand-teal" aria-hidden="true" />
										) : (
											<Copy className="size-4" aria-hidden="true" />
										)}
									</button>
									<button
										type="button"
										onClick={() => setConfirmDeleteItem(item)}
										aria-label={`Delete ${item.altText}`}
										title="Delete media asset"
										className="rounded-full p-2 text-ink/45 hover:bg-brand-coral/10 hover:text-brand-coral"
									>
										<Trash2 className="size-4" aria-hidden="true" />
									</button>
								</div>
							</div>
						</article>
					))}
				</div>
			)}

			<CloudinaryPickerModal
				open={pickerOpen}
				onClose={() => setPickerOpen(false)}
				onSelect={() => {
					void refreshAssets();
				}}
			/>

			<AdminConfirmDialog
				open={confirmDeleteItem !== null}
				title="Delete media asset?"
				description={`This removes "${confirmDeleteItem?.altText ?? "this asset"}" from Cloudinary and your Media Library. Pages using its URL will no longer load it.`}
				confirmLabel="Delete Asset"
				onCancel={() => setConfirmDeleteItem(null)}
				onConfirm={() => {
					const target = confirmDeleteItem;
					setConfirmDeleteItem(null);
					if (target) {
						void handleDelete(target.id);
					}
				}}
			/>
		</div>
	);
}
