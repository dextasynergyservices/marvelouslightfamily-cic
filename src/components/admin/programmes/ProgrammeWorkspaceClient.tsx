"use client";

import { ArrowLeft, ExternalLink, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { DynamicFormFieldBuilder } from "@/components/admin/DynamicFormFieldBuilder";
import {
	type RegistrationRowItem,
	RegistrationsTable,
} from "@/components/admin/RegistrationsTable";
import {
	ADMIN_INPUT_CLASS,
	FieldGroup,
	MediaUrlField,
	TextAreaInput,
	TextInput,
} from "@/components/admin/SectionEditors/EditorPrimitives";
import { RichTextEditor } from "@/components/admin/SectionEditors/RichTextEditor";
import type { Programme } from "@/db/schema/content";
import type { ProgrammeFormField } from "@/db/schema/events";
import { toSlug } from "@/lib/admin/cms-validators";
import { readJsonSafe } from "@/lib/admin/http";
import { cn } from "@/lib/utils";

type TabId = "details" | "capacity" | "fields" | "registrations";

export function ProgrammeWorkspaceClient({
	initialProgramme,
	initialFields,
	initialRegistrations,
}: {
	initialProgramme: Programme;
	initialFields: ProgrammeFormField[];
	initialRegistrations: RegistrationRowItem[];
}) {
	const router = useRouter();
	const [activeTab, setActiveTab] = useState<TabId>("details");
	const [saving, setSaving] = useState(false);

	const [form, setForm] = useState({
		title: initialProgramme.title,
		slug: initialProgramme.slug,
		eyebrow: initialProgramme.eyebrow,
		tagline: initialProgramme.tagline,
		ageRange: initialProgramme.ageRange,
		scheduleText: initialProgramme.scheduleText,
		venueText: initialProgramme.venueText,
		summary: initialProgramme.summary,
		sanitizedHtml: initialProgramme.sanitizedHtml,
		sensoryAccessNotes: initialProgramme.sensoryAccessNotes ?? "",
		coverImageUrl: initialProgramme.coverImageUrl ?? "",
		coverImageAlt: initialProgramme.coverImageAlt ?? "",
		isFeatured: initialProgramme.isFeatured,
		registrationEnabled: initialProgramme.registrationEnabled,
		capacity: initialProgramme.capacity ? String(initialProgramme.capacity) : "",
		waitlistEnabled: initialProgramme.waitlistEnabled,
		confirmationMessage: initialProgramme.confirmationMessage ?? "",
		confirmationEmailNote: initialProgramme.confirmationEmailNote ?? "",
		status: initialProgramme.status,
		sortOrder: initialProgramme.sortOrder,
		seoTitle: initialProgramme.seoTitle ?? "",
		seoDescription: initialProgramme.seoDescription ?? "",
	});

	async function handleSaveDetails(e: FormEvent) {
		e.preventDefault();
		setSaving(true);
		try {
			const res = await fetch(`/api/admin/programmes/${initialProgramme.id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...form,
					highlightsJson: initialProgramme.highlightsJson,
					capacity: form.capacity.trim() ? Number.parseInt(form.capacity, 10) : null,
					sensoryAccessNotes: form.sensoryAccessNotes || null,
					coverImageUrl: form.coverImageUrl || null,
					coverImageAlt: form.coverImageAlt || null,
					confirmationMessage: form.confirmationMessage || null,
					confirmationEmailNote: form.confirmationEmailNote || null,
					seoTitle: form.seoTitle || null,
					seoDescription: form.seoDescription || null,
				}),
			});
			const json = await readJsonSafe<{ programme?: Programme; error?: string }>(res);
			if (!res.ok || !json?.programme) {
				toast.error(json?.error ?? "Unable to save programme.");
				return;
			}
			toast.success("Programme settings saved and published to the website.");
			router.refresh();
		} catch {
			toast.error("Network error while saving programme.");
		} finally {
			setSaving(false);
		}
	}

	const tabs: Array<{ id: TabId; label: string }> = [
		{ id: "details", label: "Details & Sensory Guide" },
		{ id: "capacity", label: "Registration & Capacity" },
		{ id: "fields", label: `Form Builder (${initialFields.length})` },
		{ id: "registrations", label: `Registrations (${initialRegistrations.length})` },
	];

	return (
		<div className="space-y-6">
			{/* Workspace Header */}
			<div className="flex flex-col gap-4 rounded-[24px] bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-center gap-3">
					<Link
						href="/admin/programmes"
						className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-smoke text-ink hover:bg-brand-teal hover:text-white"
						aria-label="Back to programmes"
					>
						<ArrowLeft className="size-4" aria-hidden="true" />
					</Link>
					<div>
						<h1 className="text-xl font-normal text-ink sm:text-2xl">{form.title}</h1>
						<p className="font-mono text-xs text-ink-muted">/programmes/{form.slug}</p>
					</div>
				</div>
				<Link
					href={`/programmes/${form.slug}`}
					target="_blank"
					className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-xs font-medium text-ink hover:border-brand-teal hover:text-brand-teal"
				>
					<ExternalLink className="size-3.5" aria-hidden="true" />
					View Public Page
				</Link>
			</div>

			{/* 4-Tab Bar */}
			<div className="flex flex-nowrap gap-2 overflow-x-auto pb-1">
				{tabs.map((tab) => (
					<button
						key={tab.id}
						type="button"
						onClick={() => setActiveTab(tab.id)}
						className={cn(
							"shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors",
							activeTab === tab.id
								? "bg-ink text-white"
								: "bg-white text-ink/75 shadow-2xs hover:bg-brand-ice-soft",
						)}
					>
						{tab.label}
					</button>
				))}
			</div>

			{activeTab === "details" || activeTab === "capacity" ? (
				<form
					onSubmit={handleSaveDetails}
					className="space-y-5 rounded-[24px] bg-white p-6 shadow-2xs sm:p-8"
				>
					{activeTab === "details" ? (
						<>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<TextInput
									label="Programme Title"
									value={form.title}
									onChange={(title) => setForm((p) => ({ ...p, title }))}
								/>
								<TextInput
									label="URL Slug"
									value={form.slug}
									onChange={(val) => setForm((p) => ({ ...p, slug: toSlug(val) }))}
								/>
							</div>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
								<TextInput
									label="Eyebrow"
									value={form.eyebrow}
									onChange={(eyebrow) => setForm((p) => ({ ...p, eyebrow }))}
								/>
								<TextInput
									label="Age Range"
									value={form.ageRange}
									onChange={(ageRange) => setForm((p) => ({ ...p, ageRange }))}
								/>
								<FieldGroup label="Status">
									<select
										value={form.status}
										onChange={(e) =>
											setForm((p) => ({
												...p,
												status: e.target.value as "draft" | "published",
											}))
										}
										className={ADMIN_INPUT_CLASS}
									>
										<option value="published">Published</option>
										<option value="draft">Draft</option>
									</select>
								</FieldGroup>
							</div>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<TextInput
									label="Schedule"
									value={form.scheduleText}
									onChange={(scheduleText) => setForm((p) => ({ ...p, scheduleText }))}
								/>
								<TextInput
									label="Venue"
									value={form.venueText}
									onChange={(venueText) => setForm((p) => ({ ...p, venueText }))}
								/>
							</div>
							<TextInput
								label="Tagline"
								value={form.tagline}
								onChange={(tagline) => setForm((p) => ({ ...p, tagline }))}
							/>
							<TextAreaInput
								label="Summary"
								rows={2}
								value={form.summary}
								onChange={(summary) => setForm((p) => ({ ...p, summary }))}
							/>
							<MediaUrlField
								label="Programme Cover Photo"
								value={form.coverImageUrl}
								altValue={form.coverImageAlt}
								defaultFolder="mlfcic/programmes"
								onChangeUrl={(coverImageUrl) => setForm((p) => ({ ...p, coverImageUrl }))}
								onChangeAlt={(coverImageAlt) => setForm((p) => ({ ...p, coverImageAlt }))}
							/>
							<FieldGroup label="Full Description">
								<RichTextEditor
									value={form.sanitizedHtml}
									onChange={(sanitizedHtml) => setForm((p) => ({ ...p, sanitizedHtml }))}
								/>
							</FieldGroup>
							<TextAreaInput
								label="Sensory & Accessibility Notes"
								rows={3}
								value={form.sensoryAccessNotes}
								onChange={(sensoryAccessNotes) => setForm((p) => ({ ...p, sensoryAccessNotes }))}
							/>
						</>
					) : (
						<>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<FieldGroup label="Maximum Seat Capacity (Blank = Unlimited)">
									<input
										type="number"
										min={1}
										value={form.capacity}
										onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
										className={ADMIN_INPUT_CLASS}
									/>
								</FieldGroup>
								<div className="flex flex-col justify-end gap-2 pb-1">
									<label className="flex items-center gap-2 text-sm text-ink">
										<input
											type="checkbox"
											checked={form.registrationEnabled}
											onChange={(e) =>
												setForm((p) => ({ ...p, registrationEnabled: e.target.checked }))
											}
											className="size-4 accent-brand-teal"
										/>
										Enable Public Registration Form
									</label>
									<label className="flex items-center gap-2 text-sm text-ink">
										<input
											type="checkbox"
											checked={form.waitlistEnabled}
											onChange={(e) =>
												setForm((p) => ({ ...p, waitlistEnabled: e.target.checked }))
											}
											className="size-4 accent-brand-teal"
										/>
										Automatically Waitlist When Full
									</label>
								</div>
							</div>
							<TextAreaInput
								label="Confirmation Screen Message (Optional)"
								rows={2}
								value={form.confirmationMessage}
								onChange={(confirmationMessage) => setForm((p) => ({ ...p, confirmationMessage }))}
							/>
							<TextAreaInput
								label="Extra Note Included in Confirmation Email (Optional)"
								rows={2}
								value={form.confirmationEmailNote}
								onChange={(confirmationEmailNote) =>
									setForm((p) => ({ ...p, confirmationEmailNote }))
								}
							/>
						</>
					)}

					<div className="sticky bottom-3 z-20 flex justify-end pt-2">
						<div className="rounded-full bg-white/95 p-1.5 shadow-lg ring-1 ring-ink/10 backdrop-blur-md">
							<button
								type="submit"
								disabled={saving}
								className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
							>
								{saving ? (
									<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								) : (
									<Save className="size-4" aria-hidden="true" />
								)}
								{saving ? "Saving..." : "Save Changes"}
							</button>
						</div>
					</div>
				</form>
			) : null}

			{activeTab === "fields" ? (
				<DynamicFormFieldBuilder
					endpointUrl={`/api/admin/programmes/${initialProgramme.id}/fields`}
					initialFields={initialFields}
				/>
			) : null}

			{activeTab === "registrations" ? (
				<RegistrationsTable
					contextTitle={form.title}
					registrationsEndpoint={`/api/admin/programmes/${initialProgramme.id}/registrations`}
					emailEndpoint={`/api/admin/programmes/${initialProgramme.id}/email-registrants`}
					csvFilename={`mlfcic-${form.slug}-registrations.csv`}
					defaultFolder="mlfcic/programmes"
					formFields={initialFields.map((f) => ({ fieldKey: f.fieldKey, label: f.label }))}
					initialRegistrations={initialRegistrations}
				/>
			) : null}
		</div>
	);
}
