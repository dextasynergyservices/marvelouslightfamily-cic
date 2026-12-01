"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, Eye, EyeOff, GripVertical, Trash2 } from "lucide-react";
import { getSectionMeta } from "@/lib/admin/section-catalog";
import { cn } from "@/lib/utils";

export interface SortableSectionRow {
	localId: string;
	id?: string;
	sectionKey: string;
	sectionType: string;
	isVisible: boolean;
	hasDraftDiff: boolean;
}

export function SortableSectionItem({
	section,
	selected,
	canDelete,
	onSelect,
	onToggleVisible,
	onDuplicate,
	onDelete,
}: {
	section: SortableSectionRow;
	selected: boolean;
	canDelete: boolean;
	onSelect: () => void;
	onToggleVisible: () => void;
	onDuplicate: () => void;
	onDelete: () => void;
}) {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
		id: section.localId,
	});

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	const meta = getSectionMeta(section.sectionType);

	return (
		<div
			ref={setNodeRef}
			style={style}
			className={cn(
				"rounded-[18px] border bg-white p-3 transition-all",
				selected
					? "border-brand-teal ring-2 ring-brand-teal/20"
					: "border-ink/10 hover:border-ink/25",
				isDragging ? "z-20 opacity-85 shadow-xl" : "shadow-2xs",
				!section.isVisible ? "opacity-65" : "",
			)}
		>
			<div className="flex items-start gap-2.5">
				<button
					type="button"
					aria-label={`Drag to reorder ${meta?.label ?? section.sectionType}`}
					className="mt-0.5 cursor-grab rounded-lg p-1 text-ink-muted hover:bg-smoke hover:text-ink active:cursor-grabbing"
					{...attributes}
					{...listeners}
				>
					<GripVertical className="size-4" aria-hidden="true" />
				</button>

				<button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
					<div className="flex items-center gap-2">
						<span className="truncate text-sm font-semibold text-ink">
							{meta?.label ?? section.sectionType}
						</span>
						{section.hasDraftDiff ? (
							<span
								title="Unpublished draft changes"
								className="h-2 w-2 shrink-0 rounded-full bg-brand-gold"
							/>
						) : null}
					</div>
					<p className="mt-0.5 truncate font-mono text-[11px] text-ink-muted">
						{section.sectionKey}
					</p>
				</button>

				<div className="flex shrink-0 items-center gap-1">
					<button
						type="button"
						onClick={onToggleVisible}
						aria-label={section.isVisible ? "Hide section" : "Show section"}
						title={section.isVisible ? "Visible on site" : "Hidden on site"}
						className={cn(
							"inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
							section.isVisible
								? "text-brand-teal hover:bg-brand-teal/10"
								: "text-ink-muted hover:bg-smoke",
						)}
					>
						{section.isVisible ? (
							<Eye className="size-3.5" aria-hidden="true" />
						) : (
							<EyeOff className="size-3.5" aria-hidden="true" />
						)}
					</button>
					<button
						type="button"
						onClick={onDuplicate}
						aria-label="Duplicate section"
						title="Duplicate section"
						className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:bg-smoke hover:text-ink"
					>
						<Copy className="size-3.5" aria-hidden="true" />
					</button>
					<button
						type="button"
						disabled={!canDelete}
						onClick={onDelete}
						aria-label="Remove section"
						title="Remove section"
						className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:bg-brand-coral/10 hover:text-brand-coral disabled:opacity-30"
					>
						<Trash2 className="size-3.5" aria-hidden="true" />
					</button>
				</div>
			</div>
		</div>
	);
}
