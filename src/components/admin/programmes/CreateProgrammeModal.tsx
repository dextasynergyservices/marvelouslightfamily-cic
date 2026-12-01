"use client";

import { Loader2, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import {
	ADMIN_INPUT_CLASS,
	FieldGroup,
	TextAreaInput,
	TextInput,
} from "@/components/admin/SectionEditors/EditorPrimitives";
import { toSlug } from "@/lib/admin/cms-validators";

export function CreateProgrammeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	const router = useRouter();
	const [title, setTitle] = useState("");
	const [slug, setSlug] = useState("");
	const [slugEdited, setSlugEdited] = useState(false);
	const [scheduleText, setScheduleText] = useState("Thursdays & Fridays");
	const [ageRange, setAgeRange] = useState("Ages 6–12");
	const [summary, setSummary] = useState("");
	const [submitting, setSubmitting] = useState(false);

	if (!open) {
		return null;
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		setSubmitting(true);
		try {
			const res = await fetch("/api/admin/programmes", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					title: title.trim(),
					slug: slug.trim(),
					eyebrow: "Family Programme",
					tagline:
						summary.trim().slice(0, 120) || "Weekly safe sessions for neurodivergent families",
					ageRange,
					scheduleText,
					venueText: "Kingstanding, Birmingham",
					summary: summary.trim(),
					sanitizedHtml: `<p>${summary.trim()}</p>`,
					status: "draft",
				}),
			});
			const json = (await res.json().catch(() => null)) as {
				programme?: { id: string };
				error?: string;
			} | null;
			if (!res.ok || !json?.programme) {
				toast.error(json?.error ?? "Unable to create programme.");
				return;
			}
			toast.success("Programme draft created. Opening workspace...");
			onClose();
			router.push(`/admin/programmes/${json.programme.id}`);
			router.refresh();
		} catch {
			toast.error("Network error while creating programme.");
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-labelledby="create-prog-title"
		>
			<div className="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-2xl sm:p-8">
				<div className="flex items-start justify-between">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Programmes
						</p>
						<h2 id="create-prog-title" className="mt-1 text-2xl font-normal text-ink">
							Create Programme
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

				<form onSubmit={handleSubmit} className="mt-5 space-y-4">
					<TextInput
						label="Programme Title"
						value={title}
						onChange={(val) => {
							setTitle(val);
							if (!slugEdited) {
								setSlug(toSlug(val));
							}
						}}
					/>
					<FieldGroup label="URL Slug">
						<input
							type="text"
							required
							value={slug}
							onChange={(e) => {
								setSlugEdited(true);
								setSlug(toSlug(e.target.value));
							}}
							className={ADMIN_INPUT_CLASS}
						/>
					</FieldGroup>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<TextInput label="Schedule" value={scheduleText} onChange={setScheduleText} />
						<TextInput label="Age Range" value={ageRange} onChange={setAgeRange} />
					</div>
					<TextAreaInput label="Summary" rows={3} value={summary} onChange={setSummary} />

					<div className="flex items-center justify-end gap-3 pt-2">
						<button
							type="button"
							onClick={onClose}
							className="rounded-full border border-ink/15 px-5 py-2 text-sm font-medium text-ink"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={submitting}
							className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-6 py-2 text-sm font-semibold text-white disabled:opacity-60"
						>
							{submitting ? (
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
							) : (
								<Plus className="size-4" aria-hidden="true" />
							)}
							Create &amp; Configure
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
