"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import {
	MediaUrlField,
	TextAreaInput,
	TextInput,
} from "@/components/admin/SectionEditors/EditorPrimitives";

export interface PageMetaDraft {
	title: string;
	seoTitle: string;
	seoDescription: string;
	ogImageUrl: string;
}

export function PageSeoBar({
	value,
	onChange,
}: {
	value: PageMetaDraft;
	onChange: (next: PageMetaDraft) => void;
}) {
	const [expanded, setExpanded] = useState(false);

	return (
		<div className="rounded-[24px] bg-white p-5 shadow-2xs">
			<button
				type="button"
				onClick={() => setExpanded((prev) => !prev)}
				className="flex w-full items-center justify-between text-left"
			>
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-plum uppercase">
						Page Identity &amp; SEO Settings
					</p>
					<p className="mt-0.5 text-sm text-ink-muted">
						Title: <span className="font-medium text-ink">{value.title}</span>{" "}
						{value.seoTitle ? `· Meta: ${value.seoTitle}` : ""}
					</p>
				</div>
				<span className="inline-flex items-center gap-1 rounded-full bg-smoke px-3 py-1.5 text-xs font-medium text-ink">
					{expanded ? "Hide SEO" : "Edit SEO"}
					{expanded ? (
						<ChevronUp className="size-3.5" aria-hidden="true" />
					) : (
						<ChevronDown className="size-3.5" aria-hidden="true" />
					)}
				</span>
			</button>

			{expanded ? (
				<div className="mt-5 space-y-4 border-t border-ink/10 pt-5">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<TextInput
							label="Page Title"
							value={value.title}
							onChange={(title) => onChange({ ...value, title })}
						/>
						<TextInput
							label="SEO Meta Title"
							value={value.seoTitle}
							onChange={(seoTitle) => onChange({ ...value, seoTitle })}
							placeholder="Defaults to Page Title"
						/>
					</div>
					<TextAreaInput
						label="SEO Meta Description"
						rows={2}
						value={value.seoDescription}
						onChange={(seoDescription) => onChange({ ...value, seoDescription })}
					/>
					<MediaUrlField
						label="Social Share (OG) Image URL"
						value={value.ogImageUrl}
						defaultFolder="mlfcic/hero"
						onChangeUrl={(ogImageUrl) => onChange({ ...value, ogImageUrl })}
					/>
				</div>
			) : null}
		</div>
	);
}
