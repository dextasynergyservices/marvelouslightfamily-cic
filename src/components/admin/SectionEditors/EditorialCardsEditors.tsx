"use client";

import { Plus, Trash2 } from "lucide-react";
import type { PageSectionContent } from "@/lib/validators/sections";
import {
	AccentPhraseField,
	MediaUrlField,
	StringListEditor,
	TextAreaInput,
	TextInput,
	useStableListKeys,
} from "./EditorPrimitives";

type EditorialHoverListData = Extract<PageSectionContent, { sectionType: "editorial_hover_list" }>;
type PillarWheelData = Extract<PageSectionContent, { sectionType: "pillar_wheel" }>;
type StickyDeckData = Extract<PageSectionContent, { sectionType: "sticky_deck" }>;
type ApproachStepsData = Extract<PageSectionContent, { sectionType: "approach_steps" }>;
type ImpactCardsData = Extract<PageSectionContent, { sectionType: "impact_cards" }>;

export function EditorialHoverListEditor({
	data,
	onChange,
}: {
	data: EditorialHoverListData;
	onChange: (next: EditorialHoverListData) => void;
}) {
	const rowKeys = useStableListKeys(data.rows.length, "hover-row");

	return (
		<div className="space-y-5">
			<TextInput
				label="Eyebrow"
				value={data.eyebrow}
				onChange={(eyebrow) => onChange({ ...data, eyebrow })}
			/>
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
						Support Audience Rows ({data.rows.length})
					</p>
					<button
						type="button"
						onClick={() => {
							rowKeys.appendKey();
							onChange({
								...data,
								rows: [
									...data.rows,
									{
										indexLabel: `0${data.rows.length + 1}`,
										title: "New Group",
										cardTitle: "How We Support",
										description: "Warm description for families.",
										highlights: ["Welcoming", "Sensory Aware"],
										href: "/services",
									},
								],
							});
						}}
						className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
					>
						<Plus className="size-3.5" aria-hidden="true" />
						Add Row
					</button>
				</div>

				{data.rows.map((row, idx) => (
					<div
						key={rowKeys.getKey(idx)}
						className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
					>
						<div className="flex items-center justify-between">
							<span className="text-xs font-semibold text-brand-plum">Row {row.indexLabel}</span>
							<button
								type="button"
								disabled={data.rows.length <= 1}
								onClick={() => {
									rowKeys.removeKeyAt(idx);
									onChange({ ...data, rows: data.rows.filter((_, i) => i !== idx) });
								}}
								className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
							>
								<Trash2 className="size-3.5" aria-hidden="true" />
								Remove
							</button>
						</div>
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
							<TextInput
								label="Index"
								value={row.indexLabel}
								onChange={(indexLabel) =>
									onChange({
										...data,
										rows: data.rows.map((r, i) => (i === idx ? { ...r, indexLabel } : r)),
									})
								}
							/>
							<TextInput
								label="Row Title"
								value={row.title}
								onChange={(title) =>
									onChange({
										...data,
										rows: data.rows.map((r, i) => (i === idx ? { ...r, title } : r)),
									})
								}
							/>
							<TextInput
								label="Link URL"
								value={row.href}
								onChange={(href) =>
									onChange({
										...data,
										rows: data.rows.map((r, i) => (i === idx ? { ...r, href } : r)),
									})
								}
							/>
						</div>
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<TextInput
								label="Card Headline"
								value={row.cardTitle}
								onChange={(cardTitle) =>
									onChange({
										...data,
										rows: data.rows.map((r, i) => (i === idx ? { ...r, cardTitle } : r)),
									})
								}
							/>
							<TextInput
								label="Footer Badge (Optional)"
								value={row.footerBadge ?? ""}
								onChange={(val) =>
									onChange({
										...data,
										rows: data.rows.map((r, i) =>
											i === idx ? { ...r, footerBadge: val || undefined } : r,
										),
									})
								}
							/>
						</div>
						<TextAreaInput
							label="Card Description"
							rows={2}
							value={row.description}
							onChange={(description) =>
								onChange({
									...data,
									rows: data.rows.map((r, i) => (i === idx ? { ...r, description } : r)),
								})
							}
						/>
						<StringListEditor
							label="Highlight Pills"
							items={row.highlights}
							onChange={(highlights) =>
								onChange({
									...data,
									rows: data.rows.map((r, i) => (i === idx ? { ...r, highlights } : r)),
								})
							}
						/>
					</div>
				))}
			</div>
		</div>
	);
}

export function PillarWheelEditor({
	data,
	onChange,
}: {
	data: PillarWheelData;
	onChange: (next: PillarWheelData) => void;
}) {
	const pillarKeys = useStableListKeys(data.pillars.length, "pillar");

	return (
		<div className="space-y-5">
			<TextInput
				label="Section Heading"
				value={data.heading}
				onChange={(heading) => onChange({ ...data, heading })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Pillars ({data.pillars.length})
				</p>
				<button
					type="button"
					onClick={() => {
						pillarKeys.appendKey();
						onChange({
							...data,
							pillars: [
								...data.pillars,
								{ title: "New Pillar", tag: "Core", description: "Describe this pillar." },
							],
						});
					}}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					Add Pillar
				</button>
			</div>

			{data.pillars.map((pillar, idx) => (
				<div
					key={pillarKeys.getKey(idx)}
					className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
				>
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold text-ink">{pillar.title}</span>
						<button
							type="button"
							disabled={data.pillars.length <= 1}
							onClick={() => {
								pillarKeys.removeKeyAt(idx);
								onChange({
									...data,
									pillars: data.pillars.filter((_, i) => i !== idx),
								});
							}}
							className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							Remove
						</button>
					</div>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<TextInput
							label="Title"
							value={pillar.title}
							onChange={(title) =>
								onChange({
									...data,
									pillars: data.pillars.map((p, i) => (i === idx ? { ...p, title } : p)),
								})
							}
						/>
						<TextInput
							label="Tag"
							value={pillar.tag}
							onChange={(tag) =>
								onChange({
									...data,
									pillars: data.pillars.map((p, i) => (i === idx ? { ...p, tag } : p)),
								})
							}
						/>
					</div>
					<TextAreaInput
						label="Description"
						rows={2}
						value={pillar.description}
						onChange={(description) =>
							onChange({
								...data,
								pillars: data.pillars.map((p, i) => (i === idx ? { ...p, description } : p)),
							})
						}
					/>
					<MediaUrlField
						label="Pillar Photo (Optional)"
						value={pillar.imageUrl ?? ""}
						defaultFolder="mlfcic/hero"
						onChangeUrl={(val) =>
							onChange({
								...data,
								pillars: data.pillars.map((p, i) =>
									i === idx ? { ...p, imageUrl: val || undefined } : p,
								),
							})
						}
					/>
				</div>
			))}
		</div>
	);
}

export function StickyDeckEditor({
	data,
	onChange,
}: {
	data: StickyDeckData;
	onChange: (next: StickyDeckData) => void;
}) {
	const cardKeys = useStableListKeys(data.cards.length, "deck-card");

	return (
		<div className="space-y-5">
			<TextInput
				label="Section Eyebrow"
				value={data.eyebrow}
				onChange={(eyebrow) => onChange({ ...data, eyebrow })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Deck Cards ({data.cards.length})
				</p>
				<button
					type="button"
					onClick={() => {
						cardKeys.appendKey();
						onChange({
							...data,
							cards: [
								...data.cards,
								{
									title: "Featured Initiative",
									eyebrow: "Weekly",
									description: "Explore sessions for your family.",
									href: "/programmes",
								},
							],
						});
					}}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					Add Card
				</button>
			</div>

			{data.cards.map((card, idx) => (
				<div
					key={cardKeys.getKey(idx)}
					className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
				>
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold text-ink">{card.title}</span>
						<button
							type="button"
							disabled={data.cards.length <= 1}
							onClick={() => {
								cardKeys.removeKeyAt(idx);
								onChange({ ...data, cards: data.cards.filter((_, i) => i !== idx) });
							}}
							className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							Remove
						</button>
					</div>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<TextInput
							label="Card Title"
							value={card.title}
							onChange={(title) =>
								onChange({
									...data,
									cards: data.cards.map((c, i) => (i === idx ? { ...c, title } : c)),
								})
							}
						/>
						<TextInput
							label="Eyebrow"
							value={card.eyebrow}
							onChange={(eyebrow) =>
								onChange({
									...data,
									cards: data.cards.map((c, i) => (i === idx ? { ...c, eyebrow } : c)),
								})
							}
						/>
						<TextInput
							label="Link Path"
							value={card.href}
							onChange={(href) =>
								onChange({
									...data,
									cards: data.cards.map((c, i) => (i === idx ? { ...c, href } : c)),
								})
							}
						/>
						<TextInput
							label="Badge Text (Optional)"
							value={card.badgeText ?? ""}
							onChange={(val) =>
								onChange({
									...data,
									cards: data.cards.map((c, i) =>
										i === idx ? { ...c, badgeText: val || undefined } : c,
									),
								})
							}
						/>
					</div>
					<TextAreaInput
						label="Description"
						rows={2}
						value={card.description}
						onChange={(description) =>
							onChange({
								...data,
								cards: data.cards.map((c, i) => (i === idx ? { ...c, description } : c)),
							})
						}
					/>
					<MediaUrlField
						label="Card Image (Optional)"
						value={card.imageUrl ?? ""}
						defaultFolder="mlfcic/programmes"
						onChangeUrl={(val) =>
							onChange({
								...data,
								cards: data.cards.map((c, i) =>
									i === idx ? { ...c, imageUrl: val || undefined } : c,
								),
							})
						}
					/>
				</div>
			))}
		</div>
	);
}

export function ApproachStepsEditor({
	data,
	onChange,
}: {
	data: ApproachStepsData;
	onChange: (next: ApproachStepsData) => void;
}) {
	const stepKeys = useStableListKeys(data.steps.length, "step");

	return (
		<div className="space-y-5">
			<TextInput
				label="Section Heading"
				value={data.heading}
				onChange={(heading) => onChange({ ...data, heading })}
			/>
			<TextAreaInput
				label="Guiding Quote"
				rows={2}
				value={data.guidingQuote}
				onChange={(guidingQuote) => onChange({ ...data, guidingQuote })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Approach Steps ({data.steps.length})
				</p>
				<button
					type="button"
					onClick={() => {
						stepKeys.appendKey();
						onChange({
							...data,
							steps: [
								...data.steps,
								{
									stepLabel: `Step ${data.steps.length + 1}`,
									title: "Step Title",
									description: "How we support children gently.",
								},
							],
						});
					}}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					Add Step
				</button>
			</div>

			{data.steps.map((step, idx) => (
				<div
					key={stepKeys.getKey(idx)}
					className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
				>
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold text-brand-teal">{step.stepLabel}</span>
						<button
							type="button"
							disabled={data.steps.length <= 1}
							onClick={() => {
								stepKeys.removeKeyAt(idx);
								onChange({ ...data, steps: data.steps.filter((_, i) => i !== idx) });
							}}
							className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							Remove
						</button>
					</div>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<TextInput
							label="Step Label"
							value={step.stepLabel}
							onChange={(stepLabel) =>
								onChange({
									...data,
									steps: data.steps.map((s, i) => (i === idx ? { ...s, stepLabel } : s)),
								})
							}
						/>
						<TextInput
							label="Step Title"
							value={step.title}
							onChange={(title) =>
								onChange({
									...data,
									steps: data.steps.map((s, i) => (i === idx ? { ...s, title } : s)),
								})
							}
						/>
					</div>
					<TextAreaInput
						label="Step Description"
						rows={2}
						value={step.description}
						onChange={(description) =>
							onChange({
								...data,
								steps: data.steps.map((s, i) => (i === idx ? { ...s, description } : s)),
							})
						}
					/>
				</div>
			))}
		</div>
	);
}

export function ImpactCardsEditor({
	data,
	onChange,
}: {
	data: ImpactCardsData;
	onChange: (next: ImpactCardsData) => void;
}) {
	const quoteKeys = useStableListKeys(data.cards.length, "impact");

	return (
		<div className="space-y-5">
			<TextAreaInput
				label="Headline"
				rows={2}
				value={data.headline}
				onChange={(headline) => onChange({ ...data, headline })}
			/>
			<AccentPhraseField
				headline={data.headline}
				accentPhrase={data.accentPhrase}
				onChange={(accentPhrase) => onChange({ ...data, accentPhrase })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Impact Quotes ({data.cards.length})
				</p>
				<button
					type="button"
					onClick={() => {
						quoteKeys.appendKey();
						onChange({
							...data,
							cards: [
								...data.cards,
								{
									quote: "Families feel genuinely supported here.",
									attribution: "Parent Carer",
									tag: "Community Voice",
								},
							],
						});
					}}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					Add Quote
				</button>
			</div>

			{data.cards.map((card, idx) => (
				<div
					key={quoteKeys.getKey(idx)}
					className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
				>
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold text-ink">{card.attribution}</span>
						<button
							type="button"
							disabled={data.cards.length <= 1}
							onClick={() => {
								quoteKeys.removeKeyAt(idx);
								onChange({ ...data, cards: data.cards.filter((_, i) => i !== idx) });
							}}
							className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							Remove
						</button>
					</div>
					<TextAreaInput
						label="Quote"
						rows={2}
						value={card.quote}
						onChange={(quote) =>
							onChange({
								...data,
								cards: data.cards.map((c, i) => (i === idx ? { ...c, quote } : c)),
							})
						}
					/>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<TextInput
							label="Attribution"
							value={card.attribution}
							onChange={(attribution) =>
								onChange({
									...data,
									cards: data.cards.map((c, i) => (i === idx ? { ...c, attribution } : c)),
								})
							}
						/>
						<TextInput
							label="Tag"
							value={card.tag}
							onChange={(tag) =>
								onChange({
									...data,
									cards: data.cards.map((c, i) => (i === idx ? { ...c, tag } : c)),
								})
							}
						/>
					</div>
				</div>
			))}
		</div>
	);
}
