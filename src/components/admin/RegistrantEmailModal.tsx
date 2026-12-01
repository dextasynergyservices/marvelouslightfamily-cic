"use client";

import { Image as ImageIcon, Loader2, Paperclip, Send, Trash2, X } from "lucide-react";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { toast } from "sonner";
import { CloudinaryPickerModal } from "@/components/admin/CloudinaryPickerModal";
import { FieldGroup, TextInput } from "@/components/admin/SectionEditors/EditorPrimitives";
import { RichTextEditor } from "@/components/admin/SectionEditors/RichTextEditor";
import {
	ALLOWED_BROADCAST_MIME_TYPES,
	MAX_BROADCAST_ATTACHMENT_BYTES,
} from "@/lib/admin/broadcast-constants";

export interface UploadedAttachmentItem {
	name: string;
	url: string;
	mimeType: string;
	bytes: number;
}

export function RegistrantEmailModal({
	open,
	endpointUrl,
	contextTitle,
	selectedRecipients,
	defaultFolder,
	onClose,
	onSent,
}: {
	open: boolean;
	endpointUrl: string;
	contextTitle: string;
	selectedRecipients: Array<{ id: string; primaryName: string; primaryEmail: string }>;
	defaultFolder: "mlfcic/events" | "mlfcic/programmes";
	onClose: () => void;
	onSent: () => void;
}) {
	const [subject, setSubject] = useState(`Update regarding ${contextTitle}`);
	const [bodyHtml, setBodyHtml] = useState(
		"<p>Hello {{name}},</p><p>Here is an important update regarding your registration (<strong>{{registration_code}}</strong>).</p><p>Warm regards,<br/>Marvellous Light Family CIC</p>",
	);
	const [inlineImageUrl, setInlineImageUrl] = useState("");
	const [inlineImageAlt, setInlineImageAlt] = useState("");
	const [pickerOpen, setPickerOpen] = useState(false);
	const [attachments, setAttachments] = useState<UploadedAttachmentItem[]>([]);
	const [uploadingFile, setUploadingFile] = useState(false);
	const [sending, setSending] = useState(false);

	if (!open) {
		return null;
	}

	async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) {
			return;
		}

		if (!ALLOWED_BROADCAST_MIME_TYPES.has(file.type)) {
			toast.error("Only PDF, PNG, JPG, WebP, or DOCX attachments are allowed.");
			return;
		}

		const currentBytes = attachments.reduce((sum, item) => sum + item.bytes, 0);
		if (currentBytes + file.size > MAX_BROADCAST_ATTACHMENT_BYTES) {
			toast.error("Combined attachment size exceeds the 10 MB limit.");
			return;
		}

		setUploadingFile(true);
		try {
			const signRes = await fetch("/api/admin/media/sign", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					folder: "mlfcic/attachments",
					mimeType: file.type,
					bytes: file.size,
				}),
			});
			const signPayload = (await signRes.json()) as {
				signature?: string;
				timestamp?: number;
				cloudName?: string;
				apiKey?: string;
				folder?: string;
				resourceType?: "image" | "video" | "raw";
				error?: string;
			};

			if (!signRes.ok || !signPayload.signature || !signPayload.cloudName || !signPayload.apiKey) {
				throw new Error(signPayload.error ?? "Unable to sign attachment upload.");
			}

			const formData = new FormData();
			formData.append("file", file);
			formData.append("api_key", signPayload.apiKey);
			formData.append("timestamp", String(signPayload.timestamp));
			formData.append("signature", signPayload.signature);
			formData.append("folder", signPayload.folder ?? "mlfcic/attachments");

			const uploadRes = await fetch(
				`https://api.cloudinary.com/v1_1/${signPayload.cloudName}/${signPayload.resourceType ?? "auto"}/upload`,
				{ method: "POST", body: formData },
			);
			const uploaded = (await uploadRes.json()) as {
				secure_url?: string;
				bytes?: number;
				error?: { message?: string };
			};
			const uploadedUrl = uploaded.secure_url;
			if (!uploadRes.ok || !uploadedUrl) {
				throw new Error(uploaded.error?.message ?? "Cloudinary attachment upload failed.");
			}

			setAttachments((prev) => [
				...prev,
				{
					name: file.name,
					url: uploadedUrl,
					mimeType: file.type,
					bytes: uploaded.bytes ?? file.size,
				},
			]);
			toast.success(`Attached "${file.name}".`);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to attach file.");
		} finally {
			setUploadingFile(false);
		}
	}

	async function handleSend(e: FormEvent) {
		e.preventDefault();
		setSending(true);
		try {
			const res = await fetch(endpointUrl, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					recipientIds: selectedRecipients.map((r) => r.id),
					subject,
					bodyHtml,
					inlineImageUrl: inlineImageUrl || null,
					inlineImageAlt: inlineImageAlt || null,
					attachments,
				}),
			});

			const json = (await res.json().catch(() => null)) as {
				ok?: boolean;
				sentCount?: number;
				error?: string;
			} | null;
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Failed to dispatch emails.");
				return;
			}

			toast.success(
				`Sent individualized email to ${json.sentCount ?? selectedRecipients.length} registrant(s).`,
			);
			onSent();
			onClose();
		} catch {
			toast.error("Network error while sending emails.");
		} finally {
			setSending(false);
		}
	}

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-labelledby="registrant-email-title"
		>
			<div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Individualized Registrant Mailer
						</p>
						<h2 id="registrant-email-title" className="text-xl font-normal text-ink">
							Email {selectedRecipients.length} Selected Registrant(s)
						</h2>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close email composer"
						className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-smoke text-ink-muted hover:text-ink"
					>
						<X className="size-4" aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSend} className="space-y-4 overflow-y-auto p-6">
					<div className="rounded-[14px] bg-smoke/60 px-4 py-2.5 text-xs text-ink-muted">
						Sending privately one-by-one (families never see each other&apos;s emails) to:{" "}
						<span className="font-medium text-ink">
							{selectedRecipients
								.slice(0, 4)
								.map((r) => r.primaryName)
								.join(", ")}
							{selectedRecipients.length > 4 ? ` +${selectedRecipients.length - 4} more` : ""}
						</span>
					</div>

					<TextInput label="Email Subject" value={subject} onChange={setSubject} />

					<div className="space-y-1.5">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
								Message Body
							</span>
							<div className="flex items-center gap-1.5">
								<button
									type="button"
									onClick={() => setBodyHtml((prev) => `${prev}<p>{{name}}</p>`)}
									className="rounded-full bg-smoke px-2.5 py-0.5 font-mono text-[11px] text-ink hover:bg-brand-teal hover:text-white"
								>
									+ {"{{name}}"}
								</button>
								<button
									type="button"
									onClick={() => setBodyHtml((prev) => `${prev}<p>Ref: {{registration_code}}</p>`)}
									className="rounded-full bg-smoke px-2.5 py-0.5 font-mono text-[11px] text-ink hover:bg-brand-teal hover:text-white"
								>
									+ {"{{registration_code}}"}
								</button>
							</div>
						</div>
						<RichTextEditor value={bodyHtml} onChange={setBodyHtml} />
					</div>

					{/* Inline Banner Image & File Attachments */}
					<div className="grid grid-cols-1 gap-4 rounded-[16px] bg-smoke/60 p-4 sm:grid-cols-2">
						<FieldGroup label="Inline Email Graphic (Optional)">
							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() => setPickerOpen(true)}
									className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-ink px-4 text-xs font-medium text-white hover:bg-brand-teal"
								>
									<ImageIcon className="size-3.5" aria-hidden="true" />
									{inlineImageUrl ? "Change Flyer Image" : "Insert Flyer Image"}
								</button>
								{inlineImageUrl ? (
									<button
										type="button"
										onClick={() => {
											setInlineImageUrl("");
											setInlineImageAlt("");
										}}
										className="text-xs text-brand-coral hover:underline"
									>
										Remove
									</button>
								) : null}
							</div>
						</FieldGroup>

						<FieldGroup label="Attach Files (PDF, Image, DOCX)" hint="Max 10 MB total">
							<label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-ink/15 bg-white px-4 text-xs font-medium text-ink hover:border-brand-teal">
								{uploadingFile ? (
									<Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
								) : (
									<Paperclip className="size-3.5" aria-hidden="true" />
								)}
								<span>{uploadingFile ? "Uploading..." : "Attach Document / Image"}</span>
								<input
									type="file"
									disabled={uploadingFile}
									accept=".pdf,.png,.jpg,.jpeg,.webp,.docx"
									onChange={handleFileUpload}
									className="sr-only"
								/>
							</label>
						</FieldGroup>
					</div>

					{attachments.length > 0 ? (
						<div className="space-y-1.5">
							{attachments.map((att) => (
								<div
									key={att.url}
									className="flex items-center justify-between rounded-[12px] border border-ink/10 px-3.5 py-2 text-xs"
								>
									<span className="truncate font-medium text-ink">
										{att.name} ({Math.round(att.bytes / 1024)} KB)
									</span>
									<button
										type="button"
										onClick={() =>
											setAttachments((prev) => prev.filter((item) => item.url !== att.url))
										}
										className="text-ink-muted hover:text-brand-coral"
									>
										<Trash2 className="size-3.5" aria-hidden="true" />
									</button>
								</div>
							))}
						</div>
					) : null}

					<div className="flex items-center justify-end gap-3 border-t border-ink/10 pt-4">
						<button
							type="button"
							onClick={onClose}
							className="rounded-full border border-ink/15 px-5 py-2 text-sm font-medium text-ink hover:bg-smoke"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={sending || uploadingFile}
							className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-6 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
						>
							{sending ? (
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
							) : (
								<Send className="size-4" aria-hidden="true" />
							)}
							Send to {selectedRecipients.length} Registrant(s)
						</button>
					</div>
				</form>

				<CloudinaryPickerModal
					open={pickerOpen}
					defaultFolder={defaultFolder}
					onClose={() => setPickerOpen(false)}
					onSelect={(asset) => {
						setInlineImageUrl(asset.secureUrl);
						setInlineImageAlt(asset.altText);
						setPickerOpen(false);
					}}
				/>
			</div>
		</div>
	);
}
