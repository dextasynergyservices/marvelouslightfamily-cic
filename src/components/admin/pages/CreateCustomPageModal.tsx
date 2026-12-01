"use client";

import { Loader2, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import {
	ADMIN_INPUT_CLASS,
	ADMIN_TEXTAREA_CLASS,
	FieldGroup,
} from "../SectionEditors/EditorPrimitives";

function toSlug(value: string): string {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s-]/g, "")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-");
}

export function CreateCustomPageModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	const router = useRouter();
	const [title, setTitle] = useState("");
	const [slug, setSlug] = useState("");
	const [slugEdited, setSlugEdited] = useState(false);
	const [seoDescription, setSeoDescription] = useState("");
	const [submitting, setSubmitting] = useState(false);

	if (!open) {
		return null;
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		setSubmitting(true);
		try {
			const res = await fetch("/api/admin/pages", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					title: title.trim(),
					slug: slug.trim(),
					seoDescription: seoDescription.trim() || undefined,
				}),
			});

			const json = (await res.json().catch(() => null)) as {
				page?: { slug: string };
				error?: string;
			} | null;
			if (!res.ok || !json?.page) {
				toast.error(json?.error ?? "Unable to create custom page.");
				return;
			}

			toast.success(`Created draft page "/${json.page.slug}".`);
			onClose();
			router.push(`/admin/pages/${json.page.slug}`);
			router.refresh();
		} catch {
			toast.error("Network error while creating custom page.");
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-labelledby="create-custom-page-title"
		>
			<div className="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-2xl sm:p-8">
				<div className="flex items-start justify-between gap-4">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Custom CMS Page
						</p>
						<h2 id="create-custom-page-title" className="mt-1 text-2xl font-normal text-ink">
							Create Custom Page
						</h2>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close modal"
						className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-smoke text-ink-muted hover:text-ink"
					>
						<X className="size-4" aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="mt-6 space-y-4">
					<FieldGroup label="Page Title">
						<input
							type="text"
							required
							value={title}
							onChange={(e) => {
								const nextTitle = e.target.value;
								setTitle(nextTitle);
								if (!slugEdited) {
									setSlug(toSlug(nextTitle));
								}
							}}
							placeholder="e.g. Sensory Guide for Parents"
							className={ADMIN_INPUT_CLASS}
						/>
					</FieldGroup>

					<FieldGroup label="URL Path Slug" hint="Lowercase kebab-case">
						<div className="flex items-center overflow-hidden rounded-[10px] border border-ink/15 bg-smoke/60">
							<span className="border-r border-ink/10 bg-smoke px-3 py-2 text-sm text-ink-muted">
								/
							</span>
							<input
								type="text"
								required
								value={slug}
								onChange={(e) => {
									setSlugEdited(true);
									setSlug(toSlug(e.target.value));
								}}
								placeholder="sensory-guide"
								className="h-10 w-full bg-transparent px-3 text-sm text-ink focus:outline-none"
							/>
						</div>
					</FieldGroup>

					<FieldGroup label="SEO Description (Optional)">
						<textarea
							rows={2}
							value={seoDescription}
							onChange={(e) => setSeoDescription(e.target.value)}
							placeholder="Summary shown in search engines and shared links"
							className={ADMIN_TEXTAREA_CLASS}
						/>
					</FieldGroup>

					<div className="flex items-center justify-end gap-3 pt-2">
						<button
							type="button"
							onClick={onClose}
							className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-medium text-ink hover:bg-smoke"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={submitting}
							className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-teal disabled:opacity-60"
						>
							{submitting ? (
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
							) : (
								<Plus className="size-4" aria-hidden="true" />
							)}
							Create &amp; Open Studio
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
