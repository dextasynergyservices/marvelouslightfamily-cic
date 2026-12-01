"use client";

import { Plus, Trash2 } from "lucide-react";
import type { PageSectionContent } from "@/lib/validators/sections";
import {
	AccentPhraseField,
	FieldGroup,
	MediaUrlField,
	StringListEditor,
	TextAreaInput,
	TextInput,
	useStableListKeys,
} from "./EditorPrimitives";
import { RichTextEditor } from "./RichTextEditor";

type BentoGridData = Extract<PageSectionContent, { sectionType: "bento_grid" }>;
type TeamGridData = Extract<PageSectionContent, { sectionType: "team_grid" }>;
type SafeguardingBlockData = Extract<PageSectionContent, { sectionType: "safeguarding_block" }>;
type FaithFoundationData = Extract<PageSectionContent, { sectionType: "faith_foundation" }>;
type PartnersStripData = Extract<PageSectionContent, { sectionType: "partners_strip" }>;
type FounderStoryData = Extract<PageSectionContent, { sectionType: "founder_story" }>;
type FaqSplitData = Extract<PageSectionContent, { sectionType: "faq_split" }>;
type RichTextBlockData = Extract<PageSectionContent, { sectionType: "rich_text_block" }>;

export function BentoGridEditor({
	data,
	onChange,
}: {
	data: BentoGridData;
	onChange: (next: BentoGridData) => void;
}) {
	const cardKeys = useStableListKeys(data.cards.length, "bento-card");

	return (
		<div className="space-y-5">
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<TextInput
					label="Eyebrow"
					value={data.eyebrow}
					onChange={(eyebrow) => onChange({ ...data, eyebrow })}
				/>
				<TextInput
					label="Heading"
					value={data.heading}
					onChange={(heading) => onChange({ ...data, heading })}
				/>
			</div>
			<AccentPhraseField
				headline={data.heading}
				accentPhrase={data.accentPhrase}
				onChange={(accentPhrase) => onChange({ ...data, accentPhrase })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Bento Cards ({data.cards.length})
				</p>
				<button
					type="button"
					onClick={() => {
						cardKeys.appendKey();
						onChange({
							...data,
							cards: [
								...data.cards,
								{ title: "New Card", description: "Card details for families." },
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
							label="Badge (Optional)"
							value={card.badge ?? ""}
							onChange={(val) =>
								onChange({
									...data,
									cards: data.cards.map((c, i) =>
										i === idx ? { ...c, badge: val || undefined } : c,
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
					<StringListEditor
						label="Bullet Points (Optional)"
						items={card.bullets ?? []}
						addLabel="Add Bullet"
						onChange={(bullets) =>
							onChange({
								...data,
								cards: data.cards.map((c, i) =>
									i === idx ? { ...c, bullets: bullets.length ? bullets : undefined } : c,
								),
							})
						}
					/>
				</div>
			))}
		</div>
	);
}

export function TeamGridEditor({
	data,
	onChange,
}: {
	data: TeamGridData;
	onChange: (next: TeamGridData) => void;
}) {
	const memberKeys = useStableListKeys(data.members.length, "member");

	return (
		<div className="space-y-5">
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<TextInput
					label="Eyebrow"
					value={data.eyebrow}
					onChange={(eyebrow) => onChange({ ...data, eyebrow })}
				/>
				<TextInput
					label="Heading"
					value={data.heading}
					onChange={(heading) => onChange({ ...data, heading })}
				/>
			</div>
			<TextAreaInput
				label="Subtitle (Optional)"
				rows={2}
				value={data.subtitle ?? ""}
				onChange={(val) => onChange({ ...data, subtitle: val || undefined })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Team Members ({data.members.length})
				</p>
				<button
					type="button"
					onClick={() => {
						memberKeys.appendKey();
						onChange({
							...data,
							members: [
								...data.members,
								{ name: "Team Member", role: "Facilitator", bio: "Supporting families." },
							],
						});
					}}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					Add Member
				</button>
			</div>

			{data.members.map((member, idx) => (
				<div
					key={memberKeys.getKey(idx)}
					className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
				>
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold text-ink">{member.name}</span>
						<button
							type="button"
							disabled={data.members.length <= 1}
							onClick={() => {
								memberKeys.removeKeyAt(idx);
								onChange({ ...data, members: data.members.filter((_, i) => i !== idx) });
							}}
							className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							Remove
						</button>
					</div>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<TextInput
							label="Name"
							value={member.name}
							onChange={(name) =>
								onChange({
									...data,
									members: data.members.map((m, i) => (i === idx ? { ...m, name } : m)),
								})
							}
						/>
						<TextInput
							label="Role"
							value={member.role}
							onChange={(role) =>
								onChange({
									...data,
									members: data.members.map((m, i) => (i === idx ? { ...m, role } : m)),
								})
							}
						/>
					</div>
					<TextAreaInput
						label="Short Bio"
						rows={2}
						value={member.bio}
						onChange={(bio) =>
							onChange({
								...data,
								members: data.members.map((m, i) => (i === idx ? { ...m, bio } : m)),
							})
						}
					/>
					<MediaUrlField
						label="Portrait Image (Optional)"
						value={member.imageUrl ?? ""}
						defaultFolder="mlfcic/team"
						onChangeUrl={(val) =>
							onChange({
								...data,
								members: data.members.map((m, i) =>
									i === idx ? { ...m, imageUrl: val || undefined } : m,
								),
							})
						}
					/>
				</div>
			))}
		</div>
	);
}

export function SafeguardingEditor({
	data,
	onChange,
}: {
	data: SafeguardingBlockData;
	onChange: (next: SafeguardingBlockData) => void;
}) {
	return (
		<div className="space-y-5">
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<TextInput
					label="Eyebrow"
					value={data.eyebrow}
					onChange={(eyebrow) => onChange({ ...data, eyebrow })}
				/>
				<TextInput
					label="Policy Link URL"
					value={data.policyHref}
					onChange={(policyHref) => onChange({ ...data, policyHref })}
				/>
			</div>
			<TextInput
				label="Heading"
				value={data.heading}
				onChange={(heading) => onChange({ ...data, heading })}
			/>
			<TextAreaInput
				label="Summary"
				rows={3}
				value={data.summary}
				onChange={(summary) => onChange({ ...data, summary })}
			/>
			<StringListEditor
				label="Safeguarding Commitments"
				items={data.commitments}
				onChange={(commitments) => onChange({ ...data, commitments })}
			/>
		</div>
	);
}

export function FaithFoundationEditor({
	data,
	onChange,
}: {
	data: FaithFoundationData;
	onChange: (next: FaithFoundationData) => void;
}) {
	return (
		<div className="space-y-5">
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<TextInput
					label="Eyebrow"
					value={data.eyebrow}
					onChange={(eyebrow) => onChange({ ...data, eyebrow })}
				/>
				<TextInput
					label="Scripture Reference"
					value={data.scriptureReference}
					onChange={(scriptureReference) => onChange({ ...data, scriptureReference })}
				/>
			</div>
			<TextInput
				label="Heading"
				value={data.heading}
				onChange={(heading) => onChange({ ...data, heading })}
			/>
			<TextAreaInput
				label="Foundation Copy"
				rows={3}
				value={data.body}
				onChange={(body) => onChange({ ...data, body })}
			/>
			<TextAreaInput
				label="Open-to-All Inclusivity Clarification"
				rows={2}
				value={data.inclusivityNote}
				onChange={(inclusivityNote) => onChange({ ...data, inclusivityNote })}
			/>
		</div>
	);
}

export function PartnersStripEditor({
	data,
	onChange,
}: {
	data: PartnersStripData;
	onChange: (next: PartnersStripData) => void;
}) {
	const partnerKeys = useStableListKeys(data.partners.length, "strip-partner");

	return (
		<div className="space-y-5">
			<TextInput
				label="Heading"
				value={data.heading}
				onChange={(heading) => onChange({ ...data, heading })}
			/>
			<TextAreaInput
				label="Description"
				rows={2}
				value={data.description}
				onChange={(description) => onChange({ ...data, description })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Partners ({data.partners.length})
				</p>
				<button
					type="button"
					onClick={() => {
						partnerKeys.appendKey();
						onChange({
							...data,
							partners: [...data.partners, { name: "Community Partner", role: "Supporter" }],
						});
					}}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					Add Partner
				</button>
			</div>

			{data.partners.map((partner, idx) => (
				<div
					key={partnerKeys.getKey(idx)}
					className="grid grid-cols-1 gap-3 rounded-[14px] border border-ink/10 bg-smoke/50 p-3.5 sm:grid-cols-12 sm:items-end"
				>
					<div className="sm:col-span-6">
						<TextInput
							label="Partner Name"
							value={partner.name}
							onChange={(name) =>
								onChange({
									...data,
									partners: data.partners.map((p, i) => (i === idx ? { ...p, name } : p)),
								})
							}
						/>
					</div>
					<div className="sm:col-span-5">
						<TextInput
							label="Role"
							value={partner.role}
							onChange={(role) =>
								onChange({
									...data,
									partners: data.partners.map((p, i) => (i === idx ? { ...p, role } : p)),
								})
							}
						/>
					</div>
					<div className="sm:col-span-1">
						<button
							type="button"
							disabled={data.partners.length <= 1}
							onClick={() => {
								partnerKeys.removeKeyAt(idx);
								onChange({ ...data, partners: data.partners.filter((_, i) => i !== idx) });
							}}
							className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-ink/10 text-ink-muted hover:text-brand-coral disabled:opacity-30"
						>
							<Trash2 className="size-4" aria-hidden="true" />
						</button>
					</div>
				</div>
			))}
		</div>
	);
}

export function FounderStoryEditor({
	data,
	onChange,
}: {
	data: FounderStoryData;
	onChange: (next: FounderStoryData) => void;
}) {
	const storyKeys = useStableListKeys(data.storyBlocks.length, "story-chapter");

	return (
		<div className="space-y-5">
			<TextInput
				label="Story Section Heading"
				value={data.heading}
				onChange={(heading) => onChange({ ...data, heading })}
			/>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<TextInput
					label="Founder Name"
					value={data.founderName}
					onChange={(founderName) => onChange({ ...data, founderName })}
				/>
				<TextInput
					label="Founder Role"
					value={data.founderRole}
					onChange={(founderRole) => onChange({ ...data, founderRole })}
				/>
			</div>
			<MediaUrlField
				label="Founder Portrait Image"
				value={data.portraitUrl}
				altValue={data.portraitAlt}
				defaultFolder="mlfcic/team"
				onChangeUrl={(portraitUrl) => onChange({ ...data, portraitUrl })}
				onChangeAlt={(portraitAlt) => onChange({ ...data, portraitAlt })}
				onSelectAsset={(asset) =>
					onChange({
						...data,
						portraitUrl: asset.secureUrl,
						portraitAlt: asset.secureUrl ? asset.altText || data.portraitAlt : data.portraitAlt,
					})
				}
			/>
			<TextInput
				label="Credentials Label"
				value={data.credentialsLabel}
				onChange={(credentialsLabel) => onChange({ ...data, credentialsLabel })}
			/>
			<StringListEditor
				label="Founder Credentials"
				items={data.credentials}
				onChange={(credentials) => onChange({ ...data, credentials })}
			/>

			<div className="space-y-3">
				<div className="flex items-center justify-between">
					<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
						Story Chapters ({data.storyBlocks.length})
					</p>
					<button
						type="button"
						onClick={() => {
							storyKeys.appendKey();
							onChange({
								...data,
								storyBlocks: [
									...data.storyBlocks,
									{ heading: "New Chapter", paragraphs: ["Tell families about our mission."] },
								],
							});
						}}
						className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
					>
						<Plus className="size-3.5" aria-hidden="true" />
						Add Chapter
					</button>
				</div>
				{data.storyBlocks.map((block, idx) => (
					<div
						key={storyKeys.getKey(idx)}
						className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
					>
						<div className="flex items-center justify-between">
							<span className="text-xs font-semibold text-ink">{block.heading}</span>
							<button
								type="button"
								disabled={data.storyBlocks.length <= 1}
								onClick={() => {
									storyKeys.removeKeyAt(idx);
									onChange({
										...data,
										storyBlocks: data.storyBlocks.filter((_, i) => i !== idx),
									});
								}}
								className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
							>
								<Trash2 className="size-3.5" aria-hidden="true" />
								Remove
							</button>
						</div>
						<TextInput
							label="Chapter Heading"
							value={block.heading}
							onChange={(heading) =>
								onChange({
									...data,
									storyBlocks: data.storyBlocks.map((b, i) => (i === idx ? { ...b, heading } : b)),
								})
							}
						/>
						<StringListEditor
							label="Paragraphs"
							addLabel="Add Paragraph"
							items={block.paragraphs}
							onChange={(paragraphs) =>
								onChange({
									...data,
									storyBlocks: data.storyBlocks.map((b, i) =>
										i === idx ? { ...b, paragraphs } : b,
									),
								})
							}
						/>
					</div>
				))}
			</div>
		</div>
	);
}

export function FaqSplitEditor({
	data,
	onChange,
}: {
	data: FaqSplitData;
	onChange: (next: FaqSplitData) => void;
}) {
	const faqKeys = useStableListKeys(data.items.length, "faq");

	return (
		<div className="space-y-5">
			<TextInput
				label="FAQ Heading"
				value={data.heading}
				onChange={(heading) => onChange({ ...data, heading })}
			/>
			<div className="flex items-center justify-between">
				<p className="text-xs font-semibold tracking-wide text-ink/80 uppercase">
					Questions &amp; Answers ({data.items.length})
				</p>
				<button
					type="button"
					onClick={() => {
						faqKeys.appendKey();
						onChange({
							...data,
							items: [
								...data.items,
								{ question: "New question?", answer: "Clear answer for families." },
							],
						});
					}}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					Add FAQ
				</button>
			</div>

			{data.items.map((item, idx) => (
				<div
					key={faqKeys.getKey(idx)}
					className="space-y-3 rounded-[16px] border border-ink/10 bg-smoke/50 p-4"
				>
					<div className="flex items-center justify-between">
						<span className="text-xs font-semibold text-ink">Question {idx + 1}</span>
						<button
							type="button"
							disabled={data.items.length <= 1}
							onClick={() => {
								faqKeys.removeKeyAt(idx);
								onChange({ ...data, items: data.items.filter((_, i) => i !== idx) });
							}}
							className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-brand-coral disabled:opacity-30"
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							Remove
						</button>
					</div>
					<TextInput
						label="Question"
						value={item.question}
						onChange={(question) =>
							onChange({
								...data,
								items: data.items.map((it, i) => (i === idx ? { ...it, question } : it)),
							})
						}
					/>
					<TextAreaInput
						label="Answer"
						rows={3}
						value={item.answer}
						onChange={(answer) =>
							onChange({
								...data,
								items: data.items.map((it, i) => (i === idx ? { ...it, answer } : it)),
							})
						}
					/>
				</div>
			))}
		</div>
	);
}

export function RichTextBlockEditor({
	data,
	onChange,
}: {
	data: RichTextBlockData;
	onChange: (next: RichTextBlockData) => void;
}) {
	return (
		<div className="space-y-5">
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<TextInput
					label="Eyebrow (Optional)"
					value={data.eyebrow ?? ""}
					onChange={(val) => onChange({ ...data, eyebrow: val || undefined })}
				/>
				<TextInput
					label="Heading"
					value={data.heading}
					onChange={(heading) => onChange({ ...data, heading })}
				/>
			</div>
			<AccentPhraseField
				headline={data.heading}
				accentPhrase={data.accentPhrase}
				onChange={(accentPhrase) => onChange({ ...data, accentPhrase })}
			/>
			<FieldGroup label="Formatted Body Content" hint="Sanitized automatically on save & publish">
				<RichTextEditor
					value={data.sanitizedHtml}
					onChange={(sanitizedHtml) => onChange({ ...data, sanitizedHtml })}
				/>
			</FieldGroup>
		</div>
	);
}
