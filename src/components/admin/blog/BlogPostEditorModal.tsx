"use client";

import { Loader2, Save, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import {
	ADMIN_INPUT_CLASS,
	FieldGroup,
	MediaUrlField,
	TextAreaInput,
	TextInput,
} from "@/components/admin/SectionEditors/EditorPrimitives";
import { RichTextEditor } from "@/components/admin/SectionEditors/RichTextEditor";
import type { BlogCategory, BlogPost } from "@/db/schema/content";
import { toSlug } from "@/lib/admin/cms-validators";

export interface BlogFormState {
	id?: string;
	title: string;
	slug: string;
	excerpt: string;
	sanitizedHtml: string;
	coverImageUrl: string;
	coverImageAlt: string;
	categoryId: string;
	authorName: string;
	authorRole: string;
	authorAvatarUrl: string;
	readingMinutes: number;
	isFeatured: boolean;
	status: "draft" | "published";
	seoTitle: string;
	seoDescription: string;
}

function createInitialBlogState(
	existing: BlogPost | null,
	categories: BlogCategory[],
): BlogFormState {
	if (!existing) {
		return {
			title: "",
			slug: "",
			excerpt: "",
			sanitizedHtml: "<p>Write an encouraging story or update for Birmingham families.</p>",
			coverImageUrl: "",
			coverImageAlt: "",
			categoryId: categories[0]?.id ?? "",
			authorName: "Marvellous Light Team",
			authorRole: "Family Hub Facilitator",
			authorAvatarUrl: "",
			readingMinutes: 4,
			isFeatured: false,
			status: "published",
			seoTitle: "",
			seoDescription: "",
		};
	}

	return {
		id: existing.id,
		title: existing.title,
		slug: existing.slug,
		excerpt: existing.excerpt,
		sanitizedHtml: existing.sanitizedHtml,
		coverImageUrl: existing.coverImageUrl ?? "",
		coverImageAlt: existing.coverImageAlt ?? "",
		categoryId: existing.categoryId,
		authorName: existing.authorName,
		authorRole: existing.authorRole,
		authorAvatarUrl: existing.authorAvatarUrl ?? "",
		readingMinutes: existing.readingMinutes,
		isFeatured: existing.isFeatured,
		status: existing.status,
		seoTitle: existing.seoTitle ?? "",
		seoDescription: existing.seoDescription ?? "",
	};
}

export function BlogPostEditorModal({
	open,
	initialPost,
	categories,
	onClose,
	onSaved,
}: {
	open: boolean;
	initialPost: BlogPost | null;
	categories: BlogCategory[];
	onClose: () => void;
	onSaved: (post: BlogPost, isEdit: boolean) => void;
}) {
	const [form, setForm] = useState<BlogFormState>(() =>
		createInitialBlogState(initialPost, categories),
	);
	const [slugTouched, setSlugTouched] = useState(Boolean(initialPost));
	const [saving, setSaving] = useState(false);

	if (!open) {
		return null;
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		setSaving(true);
		try {
			const isEdit = Boolean(form.id);
			const res = await fetch(isEdit ? `/api/admin/blog/${form.id}` : "/api/admin/blog", {
				method: isEdit ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...form,
					coverImageUrl: form.coverImageUrl || null,
					coverImageAlt: form.coverImageAlt || null,
					authorAvatarUrl: form.authorAvatarUrl || null,
					seoTitle: form.seoTitle || null,
					seoDescription: form.seoDescription || null,
				}),
			});

			const json = (await res.json().catch(() => null)) as {
				post?: BlogPost;
				error?: string;
			} | null;
			if (!res.ok || !json?.post) {
				toast.error(json?.error ?? "Unable to save article.");
				return;
			}

			toast.success(isEdit ? "Article updated." : "Article published.");
			onSaved(json.post, isEdit);
			onClose();
		} catch {
			toast.error("Network error while saving article.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-labelledby="blog-editor-title"
		>
			<div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Blog &amp; Community Stories
						</p>
						<h2 id="blog-editor-title" className="text-xl font-normal text-ink">
							{form.id ? `Edit ${form.title}` : "Write New Story"}
						</h2>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close article editor"
						className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-smoke text-ink-muted hover:text-ink"
					>
						<X className="size-4" aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-6">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<TextInput
							label="Article Headline"
							value={form.title}
							onChange={(title) =>
								setForm((prev) => ({
									...prev,
									title,
									slug: slugTouched ? prev.slug : toSlug(title),
								}))
							}
						/>
						<TextInput
							label="URL Slug"
							value={form.slug}
							onChange={(val) => {
								setSlugTouched(true);
								setForm((prev) => ({ ...prev, slug: toSlug(val) }));
							}}
						/>
					</div>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<FieldGroup label="Category">
							<select
								value={form.categoryId}
								onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
								className={ADMIN_INPUT_CLASS}
							>
								{categories.map((cat) => (
									<option key={cat.id} value={cat.id}>
										{cat.name}
									</option>
								))}
							</select>
						</FieldGroup>
						<FieldGroup label="Status">
							<select
								value={form.status}
								onChange={(e) =>
									setForm((prev) => ({
										...prev,
										status: e.target.value as "draft" | "published",
									}))
								}
								className={ADMIN_INPUT_CLASS}
							>
								<option value="published">Published</option>
								<option value="draft">Draft</option>
							</select>
						</FieldGroup>
						<FieldGroup label="Read Time (Mins)">
							<input
								type="number"
								min={1}
								max={60}
								value={form.readingMinutes}
								onChange={(e) =>
									setForm((prev) => ({
										...prev,
										readingMinutes: Number.parseInt(e.target.value || "4", 10) || 4,
									}))
								}
								className={ADMIN_INPUT_CLASS}
							/>
						</FieldGroup>
					</div>

					<label className="flex items-center gap-2.5 text-sm font-medium text-ink">
						<input
							type="checkbox"
							checked={form.isFeatured}
							onChange={(e) => setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
							className="size-4 accent-brand-teal"
						/>
						Feature at the top of the /blog page
					</label>

					<TextAreaInput
						label="Short Excerpt"
						rows={2}
						value={form.excerpt}
						onChange={(excerpt) => setForm((prev) => ({ ...prev, excerpt }))}
					/>

					<MediaUrlField
						label="Cover Photo"
						value={form.coverImageUrl}
						altValue={form.coverImageAlt}
						defaultFolder="mlfcic/blog"
						onChangeUrl={(coverImageUrl) => setForm((prev) => ({ ...prev, coverImageUrl }))}
						onChangeAlt={(coverImageAlt) => setForm((prev) => ({ ...prev, coverImageAlt }))}
					/>

					<FieldGroup label="Article Body">
						<RichTextEditor
							value={form.sanitizedHtml}
							onChange={(sanitizedHtml) => setForm((prev) => ({ ...prev, sanitizedHtml }))}
						/>
					</FieldGroup>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<TextInput
							label="Author Name"
							value={form.authorName}
							onChange={(authorName) => setForm((prev) => ({ ...prev, authorName }))}
						/>
						<TextInput
							label="Author Role"
							value={form.authorRole}
							onChange={(authorRole) => setForm((prev) => ({ ...prev, authorRole }))}
						/>
					</div>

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
							disabled={saving}
							className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-6 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
						>
							{saving ? (
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
							) : (
								<Save className="size-4" aria-hidden="true" />
							)}
							Save Article
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
