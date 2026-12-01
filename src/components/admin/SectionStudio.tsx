"use client";

import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ArrowLeft, Eye, Loader2, Plus, Rocket, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { PageRecord, PageSectionRecord } from "@/db/schema/cms";
import {
	createUniqueSectionKey,
	getSectionMeta,
	type SectionCatalogItem,
	sectionHasUnpublishedChanges,
} from "@/lib/admin/section-catalog";
import { type PageSectionContent, pageSectionContentSchema } from "@/lib/validators/sections";
import { AdminMobileEditorDrawer } from "./AdminMobileEditorDrawer";
import { type PageMetaDraft, PageSeoBar } from "./pages/PageSeoBar";
import { SectionCatalogModal } from "./pages/SectionCatalogModal";
import { SortableSectionItem } from "./pages/SortableSectionItem";
import { SectionEditorRouter } from "./SectionEditors/SectionEditorRouter";

interface StudioSectionState {
	localId: string;
	id?: string;
	sectionKey: string;
	sectionType: string;
	isVisible: boolean;
	hasDraftDiff: boolean;
	draftContentJson: Record<string, unknown>;
}

function toStudioSections(records: PageSectionRecord[]): StudioSectionState[] {
	return records.map((rec) => ({
		localId: rec.id,
		id: rec.id,
		sectionKey: rec.sectionKey,
		sectionType: rec.sectionType,
		isVisible: rec.isVisible,
		hasDraftDiff: sectionHasUnpublishedChanges(rec),
		draftContentJson: rec.draftContentJson,
	}));
}

export function SectionStudio({
	initialPage,
	initialSections,
}: {
	initialPage: PageRecord;
	initialSections: PageSectionRecord[];
}) {
	const router = useRouter();
	const [pageStatus, setPageStatus] = useState(initialPage.status);
	const [meta, setMeta] = useState<PageMetaDraft>({
		title: initialPage.title,
		seoTitle: initialPage.seoTitle ?? "",
		seoDescription: initialPage.seoDescription ?? "",
		ogImageUrl: initialPage.ogImageUrl ?? "",
	});
	const [sections, setSections] = useState<StudioSectionState[]>(() =>
		toStudioSections(initialSections),
	);
	const [selectedLocalId, setSelectedLocalId] = useState<string>(initialSections[0]?.id ?? "");
	const [dirty, setDirty] = useState(false);
	const [savingDraft, setSavingDraft] = useState(false);
	const [publishing, setPublishing] = useState(false);
	const [catalogOpen, setCatalogOpen] = useState(false);
	const [mobileEditorOpen, setMobileEditorOpen] = useState(false);

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
		useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
	);

	const selectedSection =
		sections.find((sec) => sec.localId === selectedLocalId) ?? sections[0] ?? null;

	const parsedSelected = selectedSection
		? pageSectionContentSchema.safeParse(selectedSection.draftContentJson)
		: null;

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;
		if (!over || active.id === over.id) {
			return;
		}
		setSections((prev) => {
			const oldIdx = prev.findIndex((item) => item.localId === active.id);
			const newIdx = prev.findIndex((item) => item.localId === over.id);
			if (oldIdx < 0 || newIdx < 0) {
				return prev;
			}
			return arrayMove(prev, oldIdx, newIdx);
		});
		setDirty(true);
	}

	function handleAddSection(item: SectionCatalogItem) {
		const nextKey = createUniqueSectionKey(
			item.sectionType,
			sections.map((s) => s.sectionKey),
		);
		const localId = `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
		const nextSection: StudioSectionState = {
			localId,
			sectionKey: nextKey,
			sectionType: item.sectionType,
			isVisible: true,
			hasDraftDiff: true,
			draftContentJson: item.createDefaultContent() as unknown as Record<string, unknown>,
		};
		setSections((prev) => [...prev, nextSection]);
		setSelectedLocalId(localId);
		setMobileEditorOpen(true);
		setDirty(true);
	}

	function handleDuplicate(sec: StudioSectionState) {
		const nextKey = createUniqueSectionKey(
			sec.sectionType,
			sections.map((s) => s.sectionKey),
		);
		const localId = `dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
		const copy: StudioSectionState = {
			localId,
			sectionKey: nextKey,
			sectionType: sec.sectionType,
			isVisible: sec.isVisible,
			hasDraftDiff: true,
			draftContentJson: structuredClone(sec.draftContentJson),
		};
		setSections((prev) => [...prev, copy]);
		setSelectedLocalId(localId);
		setMobileEditorOpen(true);
		setDirty(true);
	}

	async function persistDraft(): Promise<boolean> {
		setSavingDraft(true);
		try {
			const res = await fetch(`/api/admin/pages/${encodeURIComponent(initialPage.slug)}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					title: meta.title,
					seoTitle: meta.seoTitle || null,
					seoDescription: meta.seoDescription || null,
					ogImageUrl: meta.ogImageUrl || null,
					sections: sections.map((sec, index) => ({
						id: sec.id,
						sectionKey: sec.sectionKey,
						sectionType: sec.sectionType,
						sortOrder: index,
						isVisible: sec.isVisible,
						draftContentJson: sec.draftContentJson,
					})),
				}),
			});

			const json = (await res.json().catch(() => null)) as {
				page?: PageRecord;
				sections?: PageSectionRecord[];
				error?: string;
			} | null;

			if (!res.ok || !json?.sections) {
				toast.error(json?.error ?? "Unable to save page draft.");
				return false;
			}

			const refreshed = toStudioSections(json.sections);
			setSections(refreshed);
			if (selectedSection) {
				const matching = refreshed.find((s) => s.sectionKey === selectedSection.sectionKey);
				if (matching) {
					setSelectedLocalId(matching.localId);
				}
			}
			setDirty(false);
			return true;
		} catch {
			toast.error("Network error while saving draft.");
			return false;
		} finally {
			setSavingDraft(false);
		}
	}

	async function handleSaveDraftClick() {
		const saved = await persistDraft();
		if (saved) {
			toast.success("Draft saved safely. Live public page remains unchanged until you publish.");
			router.refresh();
		}
	}

	async function handlePublishClick() {
		setPublishing(true);
		try {
			if (dirty) {
				const saved = await persistDraft();
				if (!saved) {
					return;
				}
			}

			const res = await fetch(`/api/admin/pages/${encodeURIComponent(initialPage.slug)}/publish`, {
				method: "POST",
			});
			const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to publish changes.");
				return;
			}

			setPageStatus("published");
			setSections((prev) => prev.map((sec) => ({ ...sec, hasDraftDiff: false })));
			toast.success("Changes published! Live public page updated immediately.");
			router.refresh();
		} catch {
			toast.error("Network error while publishing changes.");
		} finally {
			setPublishing(false);
		}
	}

	const selectedMeta = selectedSection ? getSectionMeta(selectedSection.sectionType) : undefined;

	return (
		<div className="space-y-6">
			{/* Top Studio Toolbar */}
			<div className="flex flex-col gap-4 rounded-[24px] bg-white p-5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
				<div className="flex flex-wrap items-center gap-3">
					<Link
						href="/admin/pages"
						className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-smoke text-ink hover:bg-brand-teal hover:text-white"
						aria-label="Back to pages list"
					>
						<ArrowLeft className="size-4" aria-hidden="true" />
					</Link>
					<div>
						<div className="flex flex-wrap items-center gap-2">
							<h1 className="text-xl font-normal text-ink sm:text-2xl">{meta.title}</h1>
							<span className="rounded-full bg-smoke px-2.5 py-0.5 font-mono text-xs text-ink-muted">
								{initialPage.slug === "home" ? "/" : `/${initialPage.slug}`}
							</span>
							<span
								className={
									pageStatus === "published"
										? "rounded-full bg-brand-teal/15 px-2.5 py-0.5 text-xs font-semibold text-brand-teal"
										: "rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-xs font-semibold text-ink"
								}
							>
								{pageStatus === "published" ? "Published" : "Draft"}
							</span>
							{dirty ? (
								<span className="rounded-full bg-brand-coral/15 px-2.5 py-0.5 text-xs font-medium text-brand-coral">
									Unsaved edits
								</span>
							) : null}
						</div>
						<p className="mt-0.5 text-xs text-ink-muted">
							Drag sections to reorder, toggle visibility, or edit fields in Draft before
							publishing.
						</p>
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2.5">
					<Link
						href={`/preview/${initialPage.slug}`}
						target="_blank"
						className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-xs font-medium text-ink hover:border-brand-teal hover:text-brand-teal"
					>
						<Eye className="size-3.5" aria-hidden="true" />
						Preview Draft
					</Link>
					<button
						type="button"
						disabled={savingDraft || publishing}
						onClick={handleSaveDraftClick}
						className="inline-flex items-center gap-2 rounded-full border border-ink bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-smoke disabled:opacity-50"
					>
						{savingDraft ? (
							<Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
						) : (
							<Save className="size-3.5" aria-hidden="true" />
						)}
						Save Draft
					</button>
					<button
						type="button"
						disabled={savingDraft || publishing}
						onClick={handlePublishClick}
						className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-5 py-2 text-xs font-semibold text-white shadow-2xs hover:opacity-90 disabled:opacity-50"
					>
						{publishing ? (
							<Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
						) : (
							<Rocket className="size-3.5" aria-hidden="true" />
						)}
						Publish Changes
					</button>
				</div>
			</div>

			<PageSeoBar
				value={meta}
				onChange={(nextMeta) => {
					setMeta(nextMeta);
					setDirty(true);
				}}
			/>

			{/* Split Studio Workspace */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
				{/* Left Column: Drag-and-Drop Ordered Sections */}
				<aside className="space-y-4 lg:col-span-4">
					<div className="flex items-center justify-between px-1">
						<p className="text-xs font-semibold tracking-widest text-ink-muted uppercase">
							Page Sections ({sections.length})
						</p>
						<button
							type="button"
							onClick={() => setCatalogOpen(true)}
							className="inline-flex items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-white hover:bg-brand-teal"
						>
							<Plus className="size-3.5" aria-hidden="true" />
							Add Section
						</button>
					</div>

					<DndContext
						id={`section-studio-dnd-${initialPage.id}`}
						sensors={sensors}
						collisionDetection={closestCenter}
						onDragEnd={handleDragEnd}
					>
						<SortableContext
							items={sections.map((s) => s.localId)}
							strategy={verticalListSortingStrategy}
						>
							<div className="space-y-2.5">
								{sections.map((sec) => (
									<SortableSectionItem
										key={sec.localId}
										section={sec}
										selected={sec.localId === selectedSection?.localId}
										canDelete={sections.length > 1}
										onSelect={() => {
											setSelectedLocalId(sec.localId);
											setMobileEditorOpen(true);
										}}
										onToggleVisible={() => {
											setSections((prev) =>
												prev.map((item) =>
													item.localId === sec.localId
														? {
																...item,
																isVisible: !item.isVisible,
																hasDraftDiff: true,
															}
														: item,
												),
											);
											setDirty(true);
										}}
										onDuplicate={() => handleDuplicate(sec)}
										onDelete={() => {
											if (sections.length <= 1) {
												return;
											}
											const remaining = sections.filter((item) => item.localId !== sec.localId);
											setSections(remaining);
											if (selectedLocalId === sec.localId) {
												setSelectedLocalId(remaining[0]?.localId ?? "");
											}
											setDirty(true);
										}}
									/>
								))}
							</div>
						</SortableContext>
					</DndContext>
				</aside>

				{/* Right Column: Desktop Typed Section Editor */}
				<div className="hidden rounded-[24px] bg-white p-6 shadow-2xs sm:p-8 lg:col-span-8 lg:block">
					{selectedSection && parsedSelected?.success ? (
						<div className="space-y-6">
							<div className="flex flex-col gap-2 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
								<div>
									<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
										{selectedMeta?.category ?? "Section Editor"}
									</p>
									<h2 className="mt-1 text-xl font-normal text-ink">
										{selectedMeta?.label ?? selectedSection.sectionType}
									</h2>
								</div>
								<span className="self-start rounded-full bg-smoke px-3 py-1 font-mono text-xs text-ink-muted">
									{selectedSection.sectionKey}
								</span>
							</div>

							<SectionEditorRouter
								key={selectedSection.localId}
								content={parsedSelected.data}
								onChange={(nextContent: PageSectionContent) => {
									setSections((prev) =>
										prev.map((item) =>
											item.localId === selectedSection.localId
												? {
														...item,
														draftContentJson: nextContent as unknown as Record<string, unknown>,
														hasDraftDiff: true,
													}
												: item,
										),
									);
									setDirty(true);
								}}
							/>
						</div>
					) : (
						<div className="py-12 text-center text-sm text-ink-muted">
							Select a section on the left to edit its fields, or add a new section.
						</div>
					)}
				</div>
			</div>

			{/* Mobile / Tablet Slide-Up Editor Drawer */}
			<AdminMobileEditorDrawer
				open={mobileEditorOpen && Boolean(selectedSection && parsedSelected?.success)}
				eyebrow={selectedMeta?.category ?? "Section Editor"}
				title={selectedMeta?.label ?? selectedSection?.sectionType ?? "Edit Section"}
				badge={selectedSection?.sectionKey}
				headerAction={
					<button
						type="button"
						disabled={savingDraft || publishing}
						onClick={handleSaveDraftClick}
						className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
					>
						{savingDraft ? (
							<Loader2 className="size-3 animate-spin" aria-hidden="true" />
						) : (
							<Save className="size-3" aria-hidden="true" />
						)}
						Save
					</button>
				}
				onClose={() => setMobileEditorOpen(false)}
			>
				{selectedSection && parsedSelected?.success ? (
					<SectionEditorRouter
						key={`mobile-${selectedSection.localId}`}
						content={parsedSelected.data}
						onChange={(nextContent: PageSectionContent) => {
							setSections((prev) =>
								prev.map((item) =>
									item.localId === selectedSection.localId
										? {
												...item,
												draftContentJson: nextContent as unknown as Record<string, unknown>,
												hasDraftDiff: true,
											}
										: item,
								),
							);
							setDirty(true);
						}}
					/>
				) : null}
			</AdminMobileEditorDrawer>

			<SectionCatalogModal
				open={catalogOpen}
				onClose={() => setCatalogOpen(false)}
				onPick={handleAddSection}
			/>
		</div>
	);
}
