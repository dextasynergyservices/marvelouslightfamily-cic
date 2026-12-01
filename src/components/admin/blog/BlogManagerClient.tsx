"use client";

import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { AdminDataTable, type AdminDataTableColumn } from "@/components/admin/AdminDataTable";
import {
	type AdminRowActionItem,
	AdminRowActionsMenu,
} from "@/components/admin/AdminRowActionsMenu";
import { ADMIN_INPUT_CLASS } from "@/components/admin/SectionEditors/EditorPrimitives";
import type { BlogCategory, BlogPost } from "@/db/schema/content";
import { toSlug } from "@/lib/admin/cms-validators";
import { readJsonSafe } from "@/lib/admin/http";
import { BlogPostEditorModal } from "./BlogPostEditorModal";

export function BlogManagerClient({
	initialPosts,
	initialCategories,
}: {
	initialPosts: BlogPost[];
	initialCategories: BlogCategory[];
}) {
	const router = useRouter();
	const [posts, setPosts] = useState(initialPosts);
	const [categories, setCategories] = useState(initialCategories);
	const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [newCatName, setNewCatName] = useState("");
	const [addingCat, setAddingCat] = useState(false);

	const catById = new Map(categories.map((cat) => [cat.id, cat.name]));

	async function handleAddCategory(e: FormEvent) {
		e.preventDefault();
		if (!newCatName.trim()) {
			return;
		}
		setAddingCat(true);
		try {
			const res = await fetch("/api/admin/blog/categories", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: newCatName.trim(),
					slug: toSlug(newCatName),
					accentColor: "#13a5b8",
					sortOrder: categories.length,
				}),
			});
			const json = await readJsonSafe<{ category?: BlogCategory; error?: string }>(res);
			const category = json?.category;
			if (!res.ok || !category) {
				toast.error(json?.error ?? "Unable to create category.");
				return;
			}
			setCategories((prev) => [...prev, category]);
			setNewCatName("");
			toast.success("Blog category added.");
			router.refresh();
		} catch {
			toast.error("Network error while creating category.");
		} finally {
			setAddingCat(false);
		}
	}

	async function handleDeletePost(post: BlogPost) {
		try {
			const res = await fetch(`/api/admin/blog/${post.id}`, { method: "DELETE" });
			const json = await readJsonSafe<{ ok?: boolean; error?: string }>(res);
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to delete article.");
				return;
			}
			setPosts((prev) => prev.filter((item) => item.id !== post.id));
			toast.success(`Deleted "${post.title}".`);
			router.refresh();
		} catch {
			toast.error("Network error while deleting article.");
		}
	}

	const columns: AdminDataTableColumn<BlogPost>[] = [
		{
			id: "title",
			header: "Article",
			accessor: (row) => `${row.title} ${row.authorName}`,
			renderCell: (row) => (
				<div>
					<button
						type="button"
						onClick={() => {
							setEditingPost(row);
							setModalOpen(true);
						}}
						className="text-left font-semibold text-ink hover:text-brand-teal"
					>
						{row.title}
					</button>
					<p className="text-xs text-ink-muted">By {row.authorName}</p>
				</div>
			),
		},
		{
			id: "category",
			header: "Category",
			accessor: (row) => catById.get(row.categoryId) ?? "General",
			renderCell: (row) => (
				<span className="inline-flex rounded-full bg-smoke px-2.5 py-0.5 text-xs font-medium text-ink/80">
					{catById.get(row.categoryId) ?? "General"}
				</span>
			),
		},
		{
			id: "status",
			header: "Status",
			accessor: (row) => row.status,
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
					{row.isFeatured ? (
						<span className="inline-flex rounded-full bg-brand-plum/15 px-2.5 py-0.5 text-[11px] font-medium text-brand-plum">
							Featured
						</span>
					) : null}
				</div>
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
						id: "edit",
						label: "Edit Article",
						icon: <Pencil className="size-3.5" aria-hidden="true" />,
						onClick: () => {
							setEditingPost(row);
							setModalOpen(true);
						},
					},
				];
				if (row.status === "published") {
					items.push({
						id: "view",
						label: "Read Public Article",
						icon: <ExternalLink className="size-3.5" aria-hidden="true" />,
						href: `/blog/${row.slug}`,
						external: true,
					});
				}
				items.push({
					id: "delete",
					label: "Delete Article",
					icon: <Trash2 className="size-3.5" aria-hidden="true" />,
					onClick: () => void handleDeletePost(row),
					destructive: true,
					confirm: {
						title: `Delete "${row.title}"?`,
						description: "This permanently removes the blog article from the website.",
						confirmLabel: "Delete Article",
					},
				});
				return <AdminRowActionsMenu label={`Actions for ${row.title}`} items={items} />;
			},
		},
	];

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 rounded-[24px] bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						Blog &amp; Community Stories
					</p>
					<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
						Stories &amp; Guides
					</h1>
					<p className="mt-1 text-sm text-ink-muted">
						Publish TipTap-formatted news, sensory guides, and family updates to /blog.
					</p>
				</div>
				<button
					type="button"
					onClick={() => {
						setEditingPost(null);
						setModalOpen(true);
					}}
					className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white shadow-2xs hover:opacity-90"
				>
					<Plus className="size-4" aria-hidden="true" />
					Write New Story
				</button>
			</div>

			{/* Category Bar */}
			<div className="flex flex-col gap-3 rounded-[24px] bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
						Categories:
					</span>
					{categories.map((cat) => (
						<span
							key={cat.id}
							className="inline-flex items-center rounded-full bg-smoke px-3 py-1 text-xs font-medium text-ink"
						>
							{cat.name}
						</span>
					))}
				</div>
				<form onSubmit={handleAddCategory} className="flex items-center gap-2">
					<input
						type="text"
						value={newCatName}
						onChange={(e) => setNewCatName(e.target.value)}
						placeholder="New category name"
						aria-label="New blog category name"
						className={ADMIN_INPUT_CLASS}
					/>
					<button
						type="submit"
						disabled={addingCat}
						className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[10px] bg-ink px-4 text-xs font-medium text-white hover:bg-brand-teal"
					>
						<Plus className="size-3.5" aria-hidden="true" />
						Add
					</button>
				</form>
			</div>

			<AdminDataTable
				title="All Articles"
				rows={posts}
				columns={columns}
				searchPlaceholder="Search article headline or author..."
				statusFilterOptions={["published", "draft"]}
				getRowStatus={(row) => row.status}
				csvFilename="mlfcic-blog-posts.csv"
			/>

			<BlogPostEditorModal
				key={editingPost?.id ?? (modalOpen ? "new-post" : "closed")}
				open={modalOpen}
				initialPost={editingPost}
				categories={categories}
				onClose={() => setModalOpen(false)}
				onSaved={(saved, isEdit) => {
					setPosts((prev) =>
						isEdit ? prev.map((row) => (row.id === saved.id ? saved : row)) : [saved, ...prev],
					);
					router.refresh();
				}}
			/>
		</div>
	);
}
