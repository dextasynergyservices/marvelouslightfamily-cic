"use client";

import { Plus, Trash2 } from "lucide-react";
import { DEFAULT_HIRING_LABEL } from "@/lib/send-vacancy";
import type { PageSectionContent } from "@/lib/validators/sections";
import {
	AccentPhraseField,
	ADMIN_INPUT_CLASS,
	CtaLinkFields,
	MediaUrlField,
	TextAreaInput,
	TextInput,
	useStableListKeys,
} from "./EditorPrimitives";

type HeroExpandingData = Extract<PageSectionContent, { sectionType: "hero_expanding" }>;
type AboutHeroData = Extract<PageSectionContent, { sectionType: "about_hero" }>;
type CtaBannerData = Extract<PageSectionContent, { sectionType: "cta_banner" }>;
type ContactSplitData = Extract<PageSectionContent, { sectionType: "contact_split" }>;

type ServicesTrackData = Extract<PageSectionContent, { sectionType: "services_track" }>;

export function HeroExpandingEditor({
	data,
	onChange,
}: {
	data: HeroExpandingData;
	onChange: (next: HeroExpandingData) => void;
}) {
	const partnerKeys = useStableListKeys(data.trustPartners.length, "hero-partner");

	return (
		<div className="space-y-5">
			<TextAreaInput
				label="Hero Headline"
				rows={2}
				value={data.headline}
				onChange={(headline) => onChange({ ...data, headline })}
			/>
			<AccentPhraseField
				headline={data.headline}
				accentPhrase={data.accentPhrase}
				onChange={(accentPhrase) => onChange({ ...data, accentPhrase })}
			/>
			<TextAreaInput
				label="Supporting Copy"
				rows={3}
				value={data.subcopy}
				onChange={(subcopy) => onChange({ ...data, subcopy })}
			/>
			<CtaLinkFields
				value={data.primaryCta}
				onChange={(primaryCta) => onChange({ ...data, primaryCta })}
			/>

			<div className="space-y-3 rounded-[16px] bg-smoke/60 p-4">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Programme Highlight Badge
				</p>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
					<TextInput
						label="Label"
						value={data.highlightBadge.label}
						onChange={(label) =>
							onChange({ ...data, highlightBadge: { ...data.highlightBadge, label } })
						}
					/>
					<TextInput
						label="Value"
						value={data.highlightBadge.value}
						onChange={(value) =>
							onChange({ ...data, highlightBadge: { ...data.highlightBadge, value } })
						}
					/>
					<TextInput
						label="Caption"
						value={data.highlightBadge.caption}
						onChange={(caption) =>
							onChange({ ...data, highlightBadge: { ...data.highlightBadge, caption } })
						}
					/>
				</div>
			</div>

			<div className="space-y-3 rounded-[16px] bg-smoke/60 p-4">
				<label className="block space-y-1.5">
					<span className="block text-xs font-semibold tracking-wide text-ink/80 uppercase">
						Hero Media Format
					</span>
					<select
						value={data.media.kind}
						onChange={(e) =>
							onChange({
								...data,
								media: {
									...data.media,
									kind: e.target.value === "image" ? "image" : "video",
								},
							})
						}
						className={ADMIN_INPUT_CLASS}
					>
						<option value="video">Looping Background Video</option>
						<option value="image">Hero Image</option>
					</select>
				</label>

				<MediaUrlField
					label="Hero Showcase Media URL"
					value={data.media.url}
					altValue={data.media.alt}
					defaultFolder="mlfcic/hero"
					onChangeUrl={(url) => {
						const inferredKind = /\/video\/upload\/|\.(mp4|webm|mov|m4v)(?:$|\?)/i.test(url)
							? "video"
							: /\.(png|jpe?g|webp|gif|avif)(?:$|\?)|\/image\/upload\//i.test(url)
								? "image"
								: data.media.kind;
						onChange({
							...data,
							media: { ...data.media, url, kind: inferredKind },
						});
					}}
					onChangeAlt={(alt) => onChange({ ...data, media: { ...data.media, alt } })}
					onSelectAsset={(asset) => {
						const nextKind =
							asset.secureUrl.length === 0
								? data.media.kind
								: asset.resourceType === "video"
									? "video"
									: "image";
						onChange({
							...data,
							media: {
								url: asset.secureUrl,
								alt: asset.secureUrl ? asset.altText || data.media.alt : data.media.alt,
								kind: nextKind,
							},
						});
					}}
				/>
			</div>

			<div className="space-y-3 rounded-[16px] bg-smoke/60 p-4">
				<div className="flex items-center justify-between gap-2">
					<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
						Trust Bar Partners
					</p>
					<button
						type="button"
						onClick={() => {
							partnerKeys.appendKey();
							onChange({
								...data,
								trustPartners: [...data.trustPartners, { name: "New Partner", badgeText: "" }],
							});
						}}
						className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
					>
						<Plus className="size-3.5" aria-hidden="true" />
						Add Partner
					</button>
				</div>
				<TextInput
					label="Trust Bar Label"
					value={data.trustBarLabel}
					onChange={(trustBarLabel) => onChange({ ...data, trustBarLabel })}
				/>
				<div className="space-y-3">
					{data.trustPartners.map((partner, idx) => (
						<div
							key={partnerKeys.getKey(idx)}
							className="space-y-3 rounded-[14px] border border-ink/10 bg-white p-3.5"
						>
							<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
								<input
									type="text"
									value={partner.name}
									placeholder="Partner name"
									aria-label={`Partner ${idx + 1} name`}
									onChange={(e) => {
										const next = data.trustPartners.map((p, i) =>
											i === idx ? { ...p, name: e.target.value } : p,
										);
										onChange({ ...data, trustPartners: next });
									}}
									className={ADMIN_INPUT_CLASS}
								/>
								<input
									type="text"
									value={partner.badgeText ?? ""}
									placeholder="Optional badge"
									aria-label={`Partner ${idx + 1} badge`}
									onChange={(e) => {
										const next = data.trustPartners.map((p, i) =>
											i === idx ? { ...p, badgeText: e.target.value || undefined } : p,
										);
										onChange({ ...data, trustPartners: next });
									}}
									className={ADMIN_INPUT_CLASS}
								/>
								<button
									type="button"
									disabled={data.trustPartners.length <= 1}
									onClick={() => {
										partnerKeys.removeKeyAt(idx);
										onChange({
											...data,
											trustPartners: data.trustPartners.filter((_, i) => i !== idx),
										});
									}}
									aria-label="Remove partner"
									className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-ink/10 text-ink-muted hover:text-brand-coral disabled:opacity-30"
								>
									<Trash2 className="size-4" aria-hidden="true" />
								</button>
							</div>

							<MediaUrlField
								label="Partner Logo Image (Optional)"
								value={partner.logoUrl ?? ""}
								defaultFolder="mlfcic/partners"
								onChangeUrl={(val) => {
									const next = data.trustPartners.map((p, i) =>
										i === idx ? { ...p, logoUrl: val || undefined } : p,
									);
									onChange({ ...data, trustPartners: next });
								}}
							/>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

export function AboutHeroEditor({
	data,
	onChange,
}: {
	data: AboutHeroData;
	onChange: (next: AboutHeroData) => void;
}) {
	return (
		<div className="space-y-5">
			<TextAreaInput
				label="About Headline"
				rows={2}
				value={data.headline}
				onChange={(headline) => onChange({ ...data, headline })}
			/>
			<AccentPhraseField
				headline={data.headline}
				accentPhrase={data.accentPhrase}
				onChange={(accentPhrase) => onChange({ ...data, accentPhrase })}
			/>
			<TextAreaInput
				label="Subtitle"
				rows={3}
				value={data.subtitle}
				onChange={(subtitle) => onChange({ ...data, subtitle })}
			/>
			<CtaLinkFields
				value={data.primaryCta}
				onChange={(primaryCta) => onChange({ ...data, primaryCta })}
			/>
			<MediaUrlField
				label="Hero Image URL"
				value={data.imageUrl}
				altValue={data.imageAlt}
				defaultFolder="mlfcic/hero"
				onChangeUrl={(imageUrl) => onChange({ ...data, imageUrl })}
				onChangeAlt={(imageAlt) => onChange({ ...data, imageAlt })}
				onSelectAsset={(asset) =>
					onChange({
						...data,
						imageUrl: asset.secureUrl,
						imageAlt: asset.secureUrl ? asset.altText || data.imageAlt : data.imageAlt,
					})
				}
			/>
		</div>
	);
}

export function CtaBannerEditor({
	data,
	onChange,
}: {
	data: CtaBannerData;
	onChange: (next: CtaBannerData) => void;
}) {
	return (
		<div className="space-y-5">
			<TextAreaInput
				label="CTA Headline"
				rows={2}
				value={data.headline}
				onChange={(headline) => onChange({ ...data, headline })}
			/>
			<AccentPhraseField
				headline={data.headline}
				accentPhrase={data.accentPhrase}
				onChange={(accentPhrase) => onChange({ ...data, accentPhrase })}
			/>
			<TextAreaInput
				label="Subtitle"
				rows={2}
				value={data.subtitle}
				onChange={(subtitle) => onChange({ ...data, subtitle })}
			/>
			<CtaLinkFields
				value={data.primaryCta}
				onChange={(primaryCta) => onChange({ ...data, primaryCta })}
			/>
		</div>
	);
}

export function ContactSplitEditor({
	data,
	onChange,
}: {
	data: ContactSplitData;
	onChange: (next: ContactSplitData) => void;
}) {
	return (
		<div className="space-y-5">
			<TextInput
				label="Badge Text"
				value={data.badgeText}
				onChange={(badgeText) => onChange({ ...data, badgeText })}
			/>
			<TextAreaInput
				label="Contact Headline"
				rows={2}
				value={data.headline}
				onChange={(headline) => onChange({ ...data, headline })}
			/>
			<AccentPhraseField
				headline={data.headline}
				accentPhrase={data.accentPhrase}
				onChange={(accentPhrase) => onChange({ ...data, accentPhrase })}
			/>
			<TextAreaInput
				label="Intro Paragraph"
				rows={3}
				value={data.intro}
				onChange={(intro) => onChange({ ...data, intro })}
			/>
			<TextInput
				label="Invitation Quote"
				value={data.invitationQuote}
				onChange={(invitationQuote) => onChange({ ...data, invitationQuote })}
			/>
		</div>
	);
}

export function ServicesTrackEditor({
	data,
	onChange,
}: {
	data: ServicesTrackData;
	onChange: (next: ServicesTrackData) => void;
}) {
	return (
		<div className="space-y-5">
			<TextInput
				label="Section Eyebrow"
				value={data.eyebrow}
				onChange={(eyebrow) => onChange({ ...data, eyebrow })}
			/>
			<TextAreaInput
				label="Subtitle (Optional)"
				rows={2}
				value={data.subtitle ?? ""}
				onChange={(val) => onChange({ ...data, subtitle: val || undefined })}
			/>
			<label className="flex items-center gap-2 text-sm">
				<input
					type="checkbox"
					checked={data.showHiringLink ?? true}
					onChange={(e) => onChange({ ...data, showHiringLink: e.target.checked })}
				/>
				Show hiring link above the Home headline when the SEND vacancy is open
			</label>
			<TextInput
				label="Hiring link text"
				value={data.hiringLabel ?? DEFAULT_HIRING_LABEL}
				onChange={(hiringLabel) => onChange({ ...data, hiringLabel })}
			/>
			<CtaLinkFields
				label="Optional Track CTA"
				value={data.cta ?? { label: "Explore All Services", href: "/services" }}
				onChange={(cta) => onChange({ ...data, cta })}
			/>
			<p className="rounded-[12px] bg-brand-ice-soft/70 px-4 py-3 text-xs text-ink-muted">
				Service cards inside this track are automatically pulled from published rows in the Services
				module.
			</p>
		</div>
	);
}
