"use client";

import { Download, Loader2, Search, Trash2, UploadCloud, X } from "lucide-react";
import Image from "next/image";
import { type ChangeEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminConfirmDialog } from "@/components/admin/AdminConfirmDialog";
import type { MediaAsset } from "@/db/schema/cms";
import { ALLOWED_CLOUDINARY_FOLDERS, type CloudinaryFolder } from "@/lib/cloudinary-folders";

export interface SelectedCloudinaryAsset {
	secureUrl: string;
	altText: string;
	publicId: string;
	resourceType: "image" | "video" | "raw";
}

export interface CloudinaryPickerModalProps {
	open: boolean;
	defaultFolder?: CloudinaryFolder;
	onClose: () => void;
	onSelect: (asset: SelectedCloudinaryAsset) => void;
	onDeletedAsset?: (secureUrl: string) => void;
}

/**
 * Signed Cloudinary direct-upload & gallery picker modal enforcing mandatory `altText`
 * on every newly uploaded asset before saving to Postgres `media_assets`.
 */
export function CloudinaryPickerModal({
	open,
	defaultFolder = "mlfcic/hero",
	onClose,
	onSelect,
	onDeletedAsset,
}: CloudinaryPickerModalProps) {
	const [assets, setAssets] = useState<MediaAsset[]>([]);
	const [loading, setLoading] = useState(false);
	const [folderFilter, setFolderFilter] = useState<string>("all");
	const [search, setSearch] = useState("");
	const [confirmDeleteItem, setConfirmDeleteItem] = useState<MediaAsset | null>(null);

	const [uploadFolder, setUploadFolder] = useState<CloudinaryFolder>(defaultFolder);
	const [altText, setAltText] = useState("");
	const [caption, setCaption] = useState("");
	const [uploading, setUploading] = useState(false);

	const loadAssets = useCallback(async () => {
		setLoading(true);
		try {
			const query = folderFilter === "all" ? "" : `?folder=${encodeURIComponent(folderFilter)}`;
			const res = await fetch(`/api/admin/media${query}`);
			if (!res.ok) {
				throw new Error("Failed to fetch assets");
			}
			const json = (await res.json()) as { assets: MediaAsset[] };
			setAssets(json.assets ?? []);
		} catch {
			toast.error("Unable to load media assets.");
		} finally {
			setLoading(false);
		}
	}, [folderFilter]);

	useEffect(() => {
		if (open) {
			void loadAssets();
		}
	}, [open, loadAssets]);

	async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		if (!file) {
			return;
		}
		if (altText.trim().length < 2) {
			toast.error("Please enter descriptive alt text before uploading.");
			event.target.value = "";
			return;
		}

		setUploading(true);
		try {
			const signRes = await fetch("/api/admin/media/sign", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					folder: uploadFolder,
					mimeType: file.type,
					bytes: file.size,
				}),
			});

			const signPayload = (await signRes.json().catch(() => null)) as {
				signature?: string;
				timestamp?: number;
				cloudName?: string;
				apiKey?: string;
				folder?: string;
				resourceType?: "image" | "video" | "raw";
				error?: string;
			} | null;

			if (
				!signRes.ok ||
				!signPayload?.signature ||
				!signPayload?.cloudName ||
				!signPayload?.apiKey
			) {
				throw new Error(signPayload?.error ?? "Unable to sign upload.");
			}

			const formData = new FormData();
			formData.append("file", file);
			formData.append("api_key", signPayload.apiKey);
			formData.append("timestamp", String(signPayload.timestamp));
			formData.append("signature", signPayload.signature);
			formData.append("folder", signPayload.folder ?? uploadFolder);

			const resourceType = signPayload.resourceType ?? "image";
			const cloudRes = await fetch(
				`https://api.cloudinary.com/v1_1/${encodeURIComponent(signPayload.cloudName)}/${resourceType}/upload`,
				{ method: "POST", body: formData },
			);

			const cloudJson = (await cloudRes.json()) as {
				public_id?: string;
				secure_url?: string;
				format?: string;
				width?: number;
				height?: number;
				bytes?: number;
				error?: { message?: string };
			};

			if (!cloudRes.ok || !cloudJson.secure_url || !cloudJson.public_id) {
				throw new Error(cloudJson.error?.message ?? "Cloudinary upload failed.");
			}

			const saveRes = await fetch("/api/admin/media", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					publicId: cloudJson.public_id,
					secureUrl: cloudJson.secure_url,
					resourceType,
					format: cloudJson.format,
					width: cloudJson.width ?? null,
					height: cloudJson.height ?? null,
					bytes: cloudJson.bytes ?? file.size,
					folder: uploadFolder,
					altText: altText.trim(),
					caption: caption.trim() || undefined,
				}),
			});

			const savedJson = (await saveRes.json().catch(() => null)) as {
				asset?: MediaAsset;
				error?: string;
			} | null;
			if (!saveRes.ok || !savedJson?.asset) {
				throw new Error(savedJson?.error ?? "Unable to save uploaded media metadata.");
			}

			toast.success("Media uploaded and saved.");
			setAltText("");
			setCaption("");
			await loadAssets();
			onSelect({
				secureUrl: savedJson.asset.secureUrl,
				altText: savedJson.asset.altText,
				publicId: savedJson.asset.publicId,
				resourceType: savedJson.asset.resourceType,
			});
			onClose();
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Upload failed.");
		} finally {
			setUploading(false);
			event.target.value = "";
		}
	}

	async function handleDelete(item: MediaAsset) {
		try {
			const res = await fetch(`/api/admin/media?id=${encodeURIComponent(item.id)}`, {
				method: "DELETE",
			});
			if (!res.ok) {
				throw new Error("Delete failed");
			}
			toast.success("Media deleted.");
			setAssets((prev) => prev.filter((asset) => asset.id !== item.id));
			onDeletedAsset?.(item.secureUrl);
		} catch {
			toast.error("Unable to delete media asset.");
		}
	}

	if (!open) {
		return null;
	}

	const filtered = assets.filter((item) => {
		if (!search.trim()) {
			return true;
		}
		const q = search.toLowerCase();
		return item.altText.toLowerCase().includes(q) || item.publicId.toLowerCase().includes(q);
	});

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
			<div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
					<div>
						<h2 className="text-lg font-medium text-ink">Cloudinary Media Library</h2>
						<p className="text-xs text-ink-muted">
							Select an uploaded asset or sign &amp; upload a new file directly.
						</p>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close media modal"
						className="rounded-full p-2 text-ink/60 hover:bg-smoke hover:text-ink"
					>
						<X className="size-4" aria-hidden="true" />
					</button>
				</div>

				<div className="flex-1 space-y-6 overflow-y-auto p-6">
					{/* Upload Section */}
					<div className="rounded-[20px] border border-ink/10 bg-smoke/70 p-5">
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
							<div>
								<label htmlFor="picker-folder" className="mb-1 block text-xs font-medium text-ink">
									Target Folder
								</label>
								<select
									id="picker-folder"
									value={uploadFolder}
									onChange={(e) => setUploadFolder(e.target.value as CloudinaryFolder)}
									className="h-10 w-full rounded-[10px] border border-ink/15 bg-white px-3 text-xs text-ink"
								>
									{ALLOWED_CLOUDINARY_FOLDERS.map((folder) => (
										<option key={folder} value={folder}>
											{folder}
										</option>
									))}
								</select>
							</div>

							<div>
								<label htmlFor="picker-alt" className="mb-1 block text-xs font-medium text-ink">
									Alt Text (Required for accessibility) *
								</label>
								<input
									id="picker-alt"
									type="text"
									value={altText}
									onChange={(e) => setAltText(e.target.value)}
									placeholder="Describe the photo cleanly..."
									className="h-10 w-full rounded-[10px] border border-ink/15 bg-white px-3 text-xs text-ink"
								/>
							</div>

							<div>
								<label htmlFor="picker-caption" className="mb-1 block text-xs font-medium text-ink">
									Optional Caption
								</label>
								<input
									id="picker-caption"
									type="text"
									value={caption}
									onChange={(e) => setCaption(e.target.value)}
									placeholder="Optional caption"
									className="h-10 w-full rounded-[10px] border border-ink/15 bg-white px-3 text-xs text-ink"
								/>
							</div>
						</div>

						<label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-dashed border-brand-teal/50 bg-white px-4 py-4 text-xs font-medium text-brand-teal-dark transition-colors hover:bg-brand-ice-soft">
							{uploading ? (
								<>
									<Loader2 className="size-4 animate-spin" aria-hidden="true" />
									<span>Uploading...</span>
								</>
							) : (
								<>
									<UploadCloud className="size-4" aria-hidden="true" />
									<span>Choose Image, Video, or Attachment to Sign &amp; Upload</span>
								</>
							)}
							<input
								type="file"
								disabled={uploading}
								onChange={handleFileUpload}
								className="sr-only"
							/>
						</label>
					</div>

					{/* Gallery Filter & Grid */}
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="relative flex-1 min-w-[200px]">
							<Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/40" />
							<input
								type="search"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Search by alt text or file ID..."
								className="h-10 w-full rounded-full border border-ink/15 bg-smoke/50 pr-4 pl-9 text-xs text-ink"
							/>
						</div>
						<select
							value={folderFilter}
							onChange={(e) => setFolderFilter(e.target.value)}
							aria-label="Filter library by folder"
							className="h-10 rounded-full border border-ink/15 bg-white px-4 text-xs text-ink"
						>
							<option value="all">All Folders</option>
							{ALLOWED_CLOUDINARY_FOLDERS.map((folder) => (
								<option key={folder} value={folder}>
									{folder}
								</option>
							))}
						</select>
					</div>

					{loading ? (
						<div className="py-12 text-center text-sm text-ink-muted">Loading media library...</div>
					) : filtered.length === 0 ? (
						<div className="rounded-[20px] bg-smoke/60 py-12 text-center text-sm text-ink-muted">
							No media assets uploaded yet. Enter alt text above and choose a file to upload.
						</div>
					) : (
						<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
							{filtered.map((item) => (
								<div
									key={item.id}
									className="group flex flex-col justify-between overflow-hidden rounded-[16px] border border-ink/10 bg-white"
								>
									<button
										type="button"
										aria-label={`Select ${item.altText}`}
										onClick={() => {
											onSelect({
												secureUrl: item.secureUrl,
												altText: item.altText,
												publicId: item.publicId,
												resourceType: item.resourceType,
											});
											onClose();
										}}
										className="relative aspect-[4/3] w-full overflow-hidden bg-smoke text-left"
									>
										{item.resourceType === "image" ? (
											<Image
												src={item.secureUrl}
												alt={item.altText}
												fill
												sizes="220px"
												className="object-cover transition-transform group-hover:scale-105"
											/>
										) : item.resourceType === "video" ? (
											<video
												src={item.secureUrl}
												muted
												playsInline
												preload="metadata"
												className="size-full object-cover"
											/>
										) : (
											<div className="flex size-full flex-col items-center justify-center gap-1 p-3 text-xs text-brand-navy">
												<Download className="size-5 text-brand-teal" aria-hidden="true" />
												<span className="uppercase">{item.resourceType}</span>
											</div>
										)}
									</button>

									<div className="flex items-center justify-between gap-2 p-3">
										<div className="min-w-0">
											<p className="truncate text-xs font-medium text-ink">{item.altText}</p>
											<p className="truncate text-[10px] text-ink-muted">{item.folder}</p>
										</div>
										<button
											type="button"
											onClick={() => setConfirmDeleteItem(item)}
											aria-label={`Delete ${item.altText}`}
											title="Delete media asset"
											className="rounded-full p-1.5 text-ink/45 hover:bg-brand-magenta/10 hover:text-brand-magenta"
										>
											<Trash2 className="size-3.5" aria-hidden="true" />
										</button>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>

			<AdminConfirmDialog
				open={confirmDeleteItem !== null}
				title="Delete media asset?"
				description={`This permanently removes "${confirmDeleteItem?.altText ?? "this asset"}" from Cloudinary and your Media Library.`}
				confirmLabel="Delete Asset"
				onCancel={() => setConfirmDeleteItem(null)}
				onConfirm={() => {
					const target = confirmDeleteItem;
					setConfirmDeleteItem(null);
					if (target) {
						void handleDelete(target);
					}
				}}
			/>
		</div>
	);
}
