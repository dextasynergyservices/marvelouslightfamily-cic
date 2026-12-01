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
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
	ADMIN_INPUT_CLASS,
	FieldGroup,
	StringListEditor,
	TextInput,
} from "@/components/admin/SectionEditors/EditorPrimitives";
import type { FieldValidationRules } from "@/db/schema/events";
import { FORM_FIELD_TYPES, toFieldKey } from "@/lib/admin/cms-validators";
import { cn } from "@/lib/utils";
import { AdminMobileEditorDrawer } from "./AdminMobileEditorDrawer";

export interface BuilderFieldItem {
	localId: string;
	id?: string;
	fieldKey: string;
	label: string;
	fieldType: (typeof FORM_FIELD_TYPES)[number];
	placeholder: string;
	helperText: string;
	optionsJson: string[];
	validationJson: FieldValidationRules;
	isRequired: boolean;
}

function makeUniqueFieldKey(baseLabel: string, existingKeys: string[]): string {
	const base = toFieldKey(baseLabel);
	if (!existingKeys.includes(base)) {
		return base;
	}
	let index = 2;
	while (existingKeys.includes(`${base}_${index}`)) {
		index += 1;
	}
	return `${base}_${index}`;
}

function SortableFieldRow({
	field,
	selected,
	onSelect,
	onDelete,
}: {
	field: BuilderFieldItem;
	selected: boolean;
	onSelect: () => void;
	onDelete: () => void;
}) {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
		id: field.localId,
	});

	return (
		<div
			ref={setNodeRef}
			style={{ transform: CSS.Transform.toString(transform), transition }}
			className={cn(
				"flex items-center gap-2 rounded-[16px] border bg-white p-3 transition-all",
				selected
					? "border-brand-teal ring-2 ring-brand-teal/20"
					: "border-ink/10 hover:border-ink/25",
				isDragging ? "z-20 opacity-85 shadow-lg" : "shadow-2xs",
			)}
		>
			<button
				type="button"
				aria-label={`Reorder ${field.label}`}
				className="cursor-grab rounded-lg p-1 text-ink-muted hover:bg-smoke hover:text-ink"
				{...attributes}
				{...listeners}
			>
				<GripVertical className="size-4" aria-hidden="true" />
			</button>

			<button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
				<div className="flex items-center gap-2">
					<span className="truncate text-sm font-semibold text-ink">{field.label}</span>
					{field.isRequired ? (
						<span className="rounded-full bg-brand-coral/15 px-2 py-0.5 text-[10px] font-bold text-brand-coral">
							Required
						</span>
					) : null}
				</div>
				<p className="truncate font-mono text-[11px] text-ink-muted">
					{field.fieldType} · {field.fieldKey}
				</p>
			</button>

			<button
				type="button"
				onClick={onDelete}
				aria-label={`Delete field ${field.label}`}
				className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-brand-coral/10 hover:text-brand-coral"
			>
				<Trash2 className="size-3.5" aria-hidden="true" />
			</button>
		</div>
	);
}

/**
 * Shared Drag-and-Drop Dynamic Registration Form Field Builder used identically by both
 * Events and Programmes Admin workspaces.
 */
export function DynamicFormFieldBuilder({
	endpointUrl,
	initialFields,
}: {
	endpointUrl: string;
	initialFields: Array<{
		id: string;
		fieldKey: string;
		label: string;
		fieldType: (typeof FORM_FIELD_TYPES)[number];
		placeholder: string | null;
		helperText: string | null;
		optionsJson: string[] | null;
		validationJson: FieldValidationRules | null;
		isRequired: boolean;
	}>;
}) {
	const router = useRouter();
	const [fields, setFields] = useState<BuilderFieldItem[]>(() =>
		initialFields.map((f) => ({
			localId: f.id,
			id: f.id,
			fieldKey: f.fieldKey,
			label: f.label,
			fieldType: f.fieldType,
			placeholder: f.placeholder ?? "",
			helperText: f.helperText ?? "",
			optionsJson: f.optionsJson ?? ["Option 1", "Option 2"],
			validationJson: f.validationJson ?? {},
			isRequired: f.isRequired,
		})),
	);
	const [selectedLocalId, setSelectedLocalId] = useState<string>(initialFields[0]?.id ?? "");
	const [saving, setSaving] = useState(false);
	const [mobileEditorOpen, setMobileEditorOpen] = useState(false);

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
		useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
	);

	const selectedField =
		fields.find((item) => item.localId === selectedLocalId) ?? fields[0] ?? null;

	function updateSelected(patch: Partial<BuilderFieldItem>) {
		if (!selectedField) {
			return;
		}
		setFields((prev) =>
			prev.map((item) => (item.localId === selectedField.localId ? { ...item, ...patch } : item)),
		);
	}

	function handleAddField() {
		const newLabel = `Custom Question ${fields.length + 1}`;
		const nextKey = makeUniqueFieldKey(
			newLabel,
			fields.map((f) => f.fieldKey),
		);
		const localId = `field-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
		const nextField: BuilderFieldItem = {
			localId,
			fieldKey: nextKey,
			label: newLabel,
			fieldType: "text",
			placeholder: "",
			helperText: "",
			optionsJson: ["Option 1", "Option 2"],
			validationJson: {},
			isRequired: false,
		};
		setFields((prev) => [...prev, nextField]);
		setSelectedLocalId(localId);
		setMobileEditorOpen(true);
	}

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;
		if (!over || active.id === over.id) {
			return;
		}
		setFields((prev) => {
			const oldIdx = prev.findIndex((i) => i.localId === active.id);
			const newIdx = prev.findIndex((i) => i.localId === over.id);
			if (oldIdx < 0 || newIdx < 0) {
				return prev;
			}
			return arrayMove(prev, oldIdx, newIdx);
		});
	}

	async function handleSaveFields() {
		setSaving(true);
		try {
			const res = await fetch(endpointUrl, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					fields: fields.map((f, index) => ({
						id: f.id,
						fieldKey: f.fieldKey,
						label: f.label,
						fieldType: f.fieldType,
						placeholder: f.placeholder || null,
						helperText: f.helperText || null,
						optionsJson: f.fieldType === "select" || f.fieldType === "radio" ? f.optionsJson : null,
						validationJson: Object.keys(f.validationJson).length > 0 ? f.validationJson : null,
						isRequired: f.isRequired,
						sortOrder: index,
					})),
				}),
			});

			const json = (await res.json().catch(() => null)) as {
				fields?: typeof initialFields;
				error?: string;
			} | null;
			if (!res.ok || !json?.fields) {
				toast.error(json?.error ?? "Unable to save form fields.");
				return;
			}

			setFields(
				json.fields.map((f) => ({
					localId: f.id,
					id: f.id,
					fieldKey: f.fieldKey,
					label: f.label,
					fieldType: f.fieldType,
					placeholder: f.placeholder ?? "",
					helperText: f.helperText ?? "",
					optionsJson: f.optionsJson ?? ["Option 1", "Option 2"],
					validationJson: f.validationJson ?? {},
					isRequired: f.isRequired,
				})),
			);
			toast.success("Dynamic form fields updated and live on public registration.");
			router.refresh();
		} catch {
			toast.error("Network error while saving form fields.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-3 rounded-[24px] bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-lg font-normal text-ink">Registration Question Builder</h2>
					<p className="text-xs text-ink-muted">
						Core fields (Parent Name, Email, Phone, Attendees, Consent) are always included. Add and
						reorder custom questions below.
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-2.5">
					<button
						type="button"
						onClick={handleAddField}
						className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-xs font-medium text-ink hover:border-brand-teal hover:text-brand-teal"
					>
						<Plus className="size-3.5" aria-hidden="true" />
						Add Question
					</button>
					<button
						type="button"
						disabled={saving}
						onClick={handleSaveFields}
						className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
					>
						{saving ? (
							<Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
						) : (
							<Save className="size-3.5" aria-hidden="true" />
						)}
						Save Form Fields
					</button>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
				{/* Field Order Column */}
				<div className="space-y-2.5 lg:col-span-4">
					<DndContext
						id={`form-builder-dnd-${endpointUrl}`}
						sensors={sensors}
						collisionDetection={closestCenter}
						onDragEnd={handleDragEnd}
					>
						<SortableContext
							items={fields.map((f) => f.localId)}
							strategy={verticalListSortingStrategy}
						>
							{fields.length === 0 ? (
								<div className="rounded-[20px] bg-white p-6 text-center text-xs text-ink-muted">
									No custom questions yet. Click <strong>Add Question</strong> to create one.
								</div>
							) : (
								<div className="space-y-2">
									{fields.map((field) => (
										<SortableFieldRow
											key={field.localId}
											field={field}
											selected={field.localId === selectedField?.localId}
											onSelect={() => {
												setSelectedLocalId(field.localId);
												setMobileEditorOpen(true);
											}}
											onDelete={() => {
												const next = fields.filter((i) => i.localId !== field.localId);
												setFields(next);
												if (selectedLocalId === field.localId) {
													setSelectedLocalId(next[0]?.localId ?? "");
												}
											}}
										/>
									))}
								</div>
							)}
						</SortableContext>
					</DndContext>
				</div>

				{/* Selected Field Config + Live Preview (Desktop Inline, Mobile in Bottom-Sheet Drawer) */}
				<div className="hidden space-y-6 rounded-[24px] bg-white p-6 shadow-2xs lg:col-span-8 lg:block">
					{selectedField ? (
						<FieldConfigContent field={selectedField} onUpdate={updateSelected} />
					) : (
						<p className="py-12 text-center text-sm text-ink-muted">
							Select or add a question on the left to configure its options and rules.
						</p>
					)}
				</div>
			</div>

			<AdminMobileEditorDrawer
				open={mobileEditorOpen && Boolean(selectedField)}
				eyebrow="Form Question"
				title={selectedField?.label ?? "Edit Question"}
				badge={selectedField?.fieldKey}
				headerAction={
					<button
						type="button"
						disabled={saving}
						onClick={handleSaveFields}
						className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
					>
						{saving ? (
							<Loader2 className="size-3 animate-spin" aria-hidden="true" />
						) : (
							<Save className="size-3" aria-hidden="true" />
						)}
						Save
					</button>
				}
				onClose={() => setMobileEditorOpen(false)}
			>
				{selectedField ? (
					<div className="space-y-5">
						<FieldConfigContent field={selectedField} onUpdate={updateSelected} />
					</div>
				) : null}
			</AdminMobileEditorDrawer>
		</div>
	);
}

function FieldConfigContent({
	field,
	onUpdate,
}: {
	field: BuilderFieldItem;
	onUpdate: (patch: Partial<BuilderFieldItem>) => void;
}) {
	return (
		<>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<TextInput
					label="Question Label"
					value={field.label}
					onChange={(label) => onUpdate({ label })}
				/>
				<TextInput
					label="Field Key (Stored JSON Key)"
					hint="Unique identifier"
					value={field.fieldKey}
					onChange={(val) => onUpdate({ fieldKey: toFieldKey(val) })}
				/>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<FieldGroup label="Field Input Type">
					<select
						value={field.fieldType}
						onChange={(e) =>
							onUpdate({
								fieldType: e.target.value as (typeof FORM_FIELD_TYPES)[number],
							})
						}
						className={ADMIN_INPUT_CLASS}
					>
						{FORM_FIELD_TYPES.map((type) => (
							<option key={type} value={type}>
								{type}
							</option>
						))}
					</select>
				</FieldGroup>

				<div className="flex items-end pb-2">
					<label className="flex items-center gap-2.5 text-sm font-medium text-ink">
						<input
							type="checkbox"
							checked={field.isRequired}
							onChange={(e) => onUpdate({ isRequired: e.target.checked })}
							className="size-4 accent-brand-teal"
						/>
						Required Field
					</label>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<TextInput
					label="Placeholder (Optional)"
					value={field.placeholder}
					onChange={(placeholder) => onUpdate({ placeholder })}
				/>
				<TextInput
					label="Helper Text (Optional)"
					value={field.helperText}
					onChange={(helperText) => onUpdate({ helperText })}
				/>
			</div>

			{field.fieldType === "select" || field.fieldType === "radio" ? (
				<StringListEditor
					label="Dropdown / Radio Choices"
					addLabel="Add Choice"
					items={field.optionsJson}
					onChange={(optionsJson) => onUpdate({ optionsJson })}
				/>
			) : null}

			<div className="rounded-[18px] bg-black p-5 text-white">
				<p className="text-[11px] font-semibold tracking-widest text-brand-teal uppercase">
					Live Public Form Preview
				</p>
				<div className="mt-3 space-y-1.5">
					<span className="block text-xs font-medium text-white/90">
						{field.label}
						{field.isRequired ? " *" : ""}
					</span>
					{field.fieldType === "textarea" ? (
						<textarea
							readOnly
							rows={2}
							placeholder={field.placeholder}
							className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/80"
						/>
					) : field.fieldType === "select" ? (
						<select
							disabled
							className="h-9 w-full rounded-xl border border-white/15 bg-white/10 px-3 text-xs text-white"
						>
							{field.optionsJson.map((opt) => (
								<option key={opt}>{opt}</option>
							))}
						</select>
					) : (
						<input
							readOnly
							type="text"
							placeholder={field.placeholder || field.fieldType}
							className="h-9 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white/80"
						/>
					)}
					{field.helperText ? (
						<p className="text-[11px] text-white/60">{field.helperText}</p>
					) : null}
				</div>
			</div>
		</>
	);
}
