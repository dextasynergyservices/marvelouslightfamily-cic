"use client";

import { Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import {
	AccentPhraseField,
	ADMIN_INPUT_CLASS,
	FieldGroup,
	MediaUrlField,
	StringListEditor,
	TextAreaInput,
	TextInput,
} from "@/components/admin/SectionEditors/EditorPrimitives";
import type { Service } from "@/db/schema/content";
import { toSlug } from "@/lib/admin/cms-validators";
import { INITIAL_VACANCY, SEND_SERVICE_SLUG, type Vacancy } from "@/lib/send-vacancy";

export interface ServiceFormState {
	id?: string;
	title: string;
	slug: string;
	eyebrow: string;
	shortDescription: string;
	heroHeadline: string;
	accentPhrase: string;
	cardImageUrl: string;
	cardImageHoverUrl: string;
	iconName: string;
	activityPillsJson: string[];
	detailSectionsJson: Service["detailSectionsJson"];
	faqsJson: Service["faqsJson"];
	showInMegamenu: boolean;
	sortOrder: number;
	status: "draft" | "published";
	seoTitle: string;
	seoDescription: string;
}

export function createServiceFormState(existing?: Service | null): ServiceFormState {
	if (!existing) {
		return {
			title: "",
			slug: "",
			eyebrow: "Support Service",
			shortDescription: "",
			heroHeadline: "",
			accentPhrase: "",
			cardImageUrl: "",
			cardImageHoverUrl: "",
			iconName: "HeartHandshake",
			activityPillsJson: ["Ages 6–12", "No Diagnosis Needed"],
			detailSectionsJson: {
				eyebrow: "What's Included",
				heading: "Designed for comfort and joy",
				items: [{ title: "Sensory-Aware Rooms", description: "Calm lighting and quiet zones." }],
				outcomesHeading: "Outcomes for Children & Carers",
				outcomes: ["Confidence through gentle play"],
			},
			faqsJson: [
				{
					question: "Do children need a diagnosis?",
					answer: "No formal diagnosis is required to attend.",
				},
			],
			showInMegamenu: true,
			sortOrder: 0,
			status: "published",
			seoTitle: "",
			seoDescription: "",
		};
	}
	return {
		id: existing.id,
		title: existing.title,
		slug: existing.slug,
		eyebrow: existing.eyebrow,
		shortDescription: existing.shortDescription,
		heroHeadline: existing.heroHeadline,
		accentPhrase: existing.accentPhrase ?? "",
		cardImageUrl: existing.cardImageUrl ?? "",
		cardImageHoverUrl: existing.cardImageHoverUrl ?? "",
		iconName: existing.iconName,
		activityPillsJson: existing.activityPillsJson ?? [],
		detailSectionsJson: existing.detailSectionsJson,
		faqsJson: existing.faqsJson ?? [],
		showInMegamenu: existing.showInMegamenu,
		sortOrder: existing.sortOrder,
		status: existing.status,
		seoTitle: existing.seoTitle ?? "",
		seoDescription: existing.seoDescription ?? "",
	};
}

export function ServiceEditorModal({
	open,
	initialService,
	onClose,
	onSaved,
}: {
	open: boolean;
	initialService: Service | null;
	onClose: () => void;
	onSaved: (saved: Service, isEdit: boolean) => void;
}) {
	const [form, setForm] = useState<ServiceFormState>(() => createServiceFormState(initialService));
	const [slugTouched, setSlugTouched] = useState(Boolean(initialService));
	const [saving, setSaving] = useState(false);

	const vacancy = form.detailSectionsJson.vacancy ?? {
		...INITIAL_VACANCY,
		status: "draft" as const,
	};
	function updateVacancy(change: Partial<Vacancy>) {
		setForm((prev) => ({
			...prev,
			detailSectionsJson: { ...prev.detailSectionsJson, vacancy: { ...vacancy, ...change } },
		}));
	}
	if (!open) {
		return null;
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		setSaving(true);
		try {
			const isEdit = Boolean(form.id);
			const url = isEdit ? `/api/admin/services/${form.id}` : "/api/admin/services";
			const res = await fetch(url, {
				method: isEdit ? "PUT" : "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...form,
					accentPhrase: form.accentPhrase || null,
					cardImageUrl: form.cardImageUrl || null,
					cardImageHoverUrl: form.cardImageHoverUrl || null,
					seoTitle: form.seoTitle || null,
					seoDescription: form.seoDescription || null,
				}),
			});

			const json = (await res.json().catch(() => null)) as {
				service?: Service;
				error?: string;
			} | null;
			if (!res.ok || !json?.service) {
				toast.error(json?.error ?? "Unable to save service.");
				return;
			}

			toast.success(isEdit ? "Service updated." : "Service created.");
			onSaved(json.service, isEdit);
			onClose();
		} catch {
			toast.error("Network error while saving service.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-labelledby="service-editor-title"
		>
			<div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Services Catalog
						</p>
						<h2 id="service-editor-title" className="text-xl font-normal text-ink">
							{form.id ? `Edit ${form.title}` : "Create Service"}
						</h2>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close service editor"
						className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-smoke text-ink-muted hover:text-ink"
					>
						<X className="size-4" aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-6">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<TextInput
							label="Service Title"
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
						<TextInput
							label="Eyebrow"
							value={form.eyebrow}
							onChange={(eyebrow) => setForm((prev) => ({ ...prev, eyebrow }))}
						/>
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
						<FieldGroup label="Sort Order">
							<input
								type="number"
								min={0}
								value={form.sortOrder}
								onChange={(e) =>
									setForm((prev) => ({
										...prev,
										sortOrder: Number.parseInt(e.target.value || "0", 10) || 0,
									}))
								}
								className={ADMIN_INPUT_CLASS}
							/>
						</FieldGroup>
					</div>

					<label className="flex items-center gap-2.5 text-sm font-medium text-ink">
						<input
							type="checkbox"
							checked={form.showInMegamenu}
							onChange={(e) => setForm((prev) => ({ ...prev, showInMegamenu: e.target.checked }))}
							className="size-4 accent-brand-teal"
						/>
						Show in Top Navigation Services Megamenu
					</label>

					<TextAreaInput
						label="Short Summary"
						rows={2}
						value={form.shortDescription}
						onChange={(shortDescription) => setForm((prev) => ({ ...prev, shortDescription }))}
					/>
					{form.slug === SEND_SERVICE_SLUG && (
						<fieldset className="space-y-3 rounded-2xl border border-ink/10 p-4">
							<legend className="px-2 font-medium">Work With Us</legend>
							<label className="block text-sm">
								Vacancy status
								<select
									className={ADMIN_INPUT_CLASS}
									value={vacancy.status}
									onChange={(e) => updateVacancy({ status: e.target.value as Vacancy["status"] })}
								>
									<option value="draft">Draft</option>
									<option value="open">Open</option>
									<option value="closed">Closed</option>
								</select>
							</label>
							<TextInput
								label="Role title"
								value={vacancy.title}
								onChange={(title) => updateVacancy({ title })}
							/>
							<TextAreaInput
								label="Role summary (optional)"
								value={vacancy.summary}
								onChange={(summary) => updateVacancy({ summary })}
							/>
							<TextInput
								label="Application email"
								value={vacancy.email}
								onChange={(email) => updateVacancy({ email })}
							/>
							<TextInput
								label="Application subject"
								value={vacancy.subject}
								onChange={(subject) => updateVacancy({ subject })}
							/>
						</fieldset>
					)}

					<TextAreaInput
						label="Detail Hero Headline"
						rows={2}
						value={form.heroHeadline}
						onChange={(heroHeadline) => setForm((prev) => ({ ...prev, heroHeadline }))}
					/>
					<AccentPhraseField
						headline={form.heroHeadline}
						accentPhrase={form.accentPhrase}
						onChange={(accentPhrase) => setForm((prev) => ({ ...prev, accentPhrase }))}
					/>

					<MediaUrlField
						label="Card Image (Optional)"
						value={form.cardImageUrl}
						defaultFolder="mlfcic/services"
						onChangeUrl={(cardImageUrl) => setForm((prev) => ({ ...prev, cardImageUrl }))}
					/>

					<StringListEditor
						label="Activity & Eligibility Pills"
						items={form.activityPillsJson}
						addLabel="Add Pill"
						onChange={(activityPillsJson) => setForm((prev) => ({ ...prev, activityPillsJson }))}
					/>

					<div className="space-y-3 rounded-[16px] bg-smoke/60 p-4">
						<div className="flex items-center justify-between">
							<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
								What&apos;s Included Bento Items ({form.detailSectionsJson.items.length})
							</p>
							<button
								type="button"
								onClick={() =>
									setForm((prev) => ({
										...prev,
										detailSectionsJson: {
											...prev.detailSectionsJson,
											items: [
												...prev.detailSectionsJson.items,
												{ title: "Included Feature", description: "How this helps children." },
											],
										},
									}))
								}
								className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
							>
								<Plus className="size-3.5" aria-hidden="true" />
								Add Bento Item
							</button>
						</div>
						{form.detailSectionsJson.items.map((item, idx) => (
							<div
								key={`${item.title}-${item.badge ?? "bento"}`}
								className="space-y-2.5 rounded-[12px] bg-white p-3"
							>
								<div className="flex items-center justify-between">
									<span className="text-xs font-semibold text-ink">Item {idx + 1}</span>
									<button
										type="button"
										onClick={() =>
											setForm((prev) => ({
												...prev,
												detailSectionsJson: {
													...prev.detailSectionsJson,
													items: prev.detailSectionsJson.items.filter((_, i) => i !== idx),
												},
											}))
										}
										className="text-xs text-ink-muted hover:text-brand-coral"
									>
										<Trash2 className="size-3.5" aria-hidden="true" />
									</button>
								</div>
								<TextInput
									label="Item Title"
									value={item.title}
									onChange={(title) =>
										setForm((prev) => ({
											...prev,
											detailSectionsJson: {
												...prev.detailSectionsJson,
												items: prev.detailSectionsJson.items.map((it, i) =>
													i === idx ? { ...it, title } : it,
												),
											},
										}))
									}
								/>
								<TextAreaInput
									label="Description"
									rows={2}
									value={item.description}
									onChange={(description) =>
										setForm((prev) => ({
											...prev,
											detailSectionsJson: {
												...prev.detailSectionsJson,
												items: prev.detailSectionsJson.items.map((it, i) =>
													i === idx ? { ...it, description } : it,
												),
											},
										}))
									}
								/>
							</div>
						))}
						<StringListEditor
							label="Child & Parent Outcomes"
							items={form.detailSectionsJson.outcomes}
							onChange={(outcomes) =>
								setForm((prev) => ({
									...prev,
									detailSectionsJson: { ...prev.detailSectionsJson, outcomes },
								}))
							}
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
							Save Service
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
