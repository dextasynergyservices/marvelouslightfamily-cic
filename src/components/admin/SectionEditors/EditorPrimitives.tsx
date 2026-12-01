"use client";

import { Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
	CloudinaryPickerModal,
	type SelectedCloudinaryAsset,
} from "@/components/admin/CloudinaryPickerModal";
import { BrandVideoPlayer } from "@/components/design-system";
import type { CloudinaryFolder } from "@/lib/cloudinary-folders";
import { isRenderableMediaUrl, isVideoMediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";

export const ADMIN_INPUT_CLASS =
	"h-10 w-full rounded-[10px] border border-ink/15 bg-smoke/60 px-3 text-sm text-ink placeholder:text-ink-muted/60 focus:border-brand-teal focus:bg-white focus:outline-none";

export const ADMIN_TEXTAREA_CLASS =
	"w-full rounded-[12px] border border-ink/15 bg-smoke/60 px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/60 focus:border-brand-teal focus:bg-white focus:outline-none";

export function FieldGroup({
	label,
	hint,
	children,
}: {
	label: string;
	hint?: string;
	children: ReactNode;
}) {
	return (
		<div className="space-y-1.5">
			<div className="flex items-baseline justify-between gap-2">
				<span className="block text-xs font-semibold tracking-wide text-ink/80 uppercase">
					{label}
				</span>
				{hint ? <span className="text-[11px] text-ink-muted">{hint}</span> : null}
			</div>
			{children}
		</div>
	);
}

export function TextInput({
	label,
	value,
	onChange,
	placeholder,
	hint,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	hint?: string;
}) {
	return (
		<FieldGroup label={label} hint={hint}>
			<input
				type="text"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				aria-label={label}
				className={ADMIN_INPUT_CLASS}
			/>
		</FieldGroup>
	);
}

export function TextAreaInput({
	label,
	value,
	onChange,
	rows = 3,
	placeholder,
	hint,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	rows?: number;
	placeholder?: string;
	hint?: string;
}) {
	return (
		<FieldGroup label={label} hint={hint}>
			<textarea
				rows={rows}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				aria-label={label}
				className={ADMIN_TEXTAREA_CLASS}
			/>
		</FieldGroup>
	);
}

export function CtaLinkFields({
	label = "Call to Action Button",
	value,
	onChange,
}: {
	label?: string;
	value: { label: string; href: string };
	onChange: (next: { label: string; href: string }) => void;
}) {
	return (
		<div className="grid grid-cols-1 gap-3 rounded-[16px] bg-smoke/60 p-4 sm:grid-cols-2">
			<TextInput
				label={`${label} Label`}
				value={value.label}
				onChange={(nextLabel) => onChange({ ...value, label: nextLabel })}
			/>
			<TextInput
				label={`${label} URL / Path`}
				value={value.href}
				onChange={(nextHref) => onChange({ ...value, href: nextHref })}
				placeholder="/programmes"
			/>
		</div>
	);
}

/**
 * Allows staff to choose an exact phrase inside a headline to highlight in brand Teal (#13A5B8),
 * with an instant live preview below the input.
 */
export function AccentPhraseField({
	headline,
	accentPhrase,
	onChange,
}: {
	headline: string;
	accentPhrase?: string;
	onChange: (next: string) => void;
}) {
	const trimmed = (accentPhrase ?? "").trim();
	const matchIdx = trimmed ? headline.toLowerCase().indexOf(trimmed.toLowerCase()) : -1;

	return (
		<div className="space-y-2 rounded-[14px] border border-brand-teal/20 bg-brand-ice-soft/60 p-3.5">
			<TextInput
				label="Accent Highlighted Phrase (Optional)"
				hint="Highlighted in #13A5B8"
				value={accentPhrase ?? ""}
				onChange={onChange}
				placeholder="Enter an exact phrase from the headline above"
			/>
			<p className="text-xs text-ink-muted">
				Preview:{" "}
				<span className="font-medium text-ink">
					{matchIdx >= 0 ? (
						<>
							{headline.slice(0, matchIdx)}
							<span className="font-semibold text-brand-teal">
								{headline.slice(matchIdx, matchIdx + trimmed.length)}
							</span>
							{headline.slice(matchIdx + trimmed.length)}
						</>
					) : (
						headline
					)}
				</span>
			</p>
		</div>
	);
}

/**
 * Maintains stable React keys for editable array rows so typing in a row's title/name
 * never remounts inputs or loses focus, while removals keep remaining row identities aligned.
 */
export function useStableListKeys(count: number, prefix = "row") {
	const counterRef = useRef(0);
	const [keys, setKeys] = useState<string[]>(() =>
		Array.from({ length: count }, () => {
			counterRef.current += 1;
			return `${prefix}-${counterRef.current}`;
		}),
	);

	useEffect(() => {
		setKeys((prev) => {
			if (prev.length === count) return prev;
			if (prev.length < count) {
				const added = Array.from({ length: count - prev.length }, () => {
					counterRef.current += 1;
					return `${prefix}-${counterRef.current}`;
				});
				return [...prev, ...added];
			}
			return prev.slice(0, count);
		});
	}, [count, prefix]);

	function getKey(pos: number): string {
		return keys[pos] ?? `${prefix}-slot-${pos}`;
	}

	function appendKey() {
		counterRef.current += 1;
		const nextKey = `${prefix}-${counterRef.current}`;
		setKeys((prev) => [...prev, nextKey]);
	}

	function removeKeyAt(pos: number) {
		setKeys((prev) => prev.filter((_, idx) => idx !== pos));
	}

	return { getKey, appendKey, removeKeyAt };
}

export function MediaUrlField({
	label,
	value,
	altValue,
	defaultFolder = "mlfcic/hero",
	onChangeUrl,
	onChangeAlt,
	onSelectAsset,
}: {
	label: string;
	value: string;
	altValue?: string;
	defaultFolder?: CloudinaryFolder;
	onChangeUrl: (url: string) => void;
	onChangeAlt?: (alt: string) => void;
	onSelectAsset?: (asset: SelectedCloudinaryAsset) => void;
}) {
	const [pickerOpen, setPickerOpen] = useState(false);

	function handleRemoveMedia() {
		if (onSelectAsset) {
			onSelectAsset({
				secureUrl: "",
				altText: "",
				publicId: "",
				resourceType: "image",
			});
			return;
		}
		onChangeUrl("");
	}

	return (
		<div className="space-y-3 rounded-[16px] bg-smoke/60 p-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-end">
				<div className="flex-1">
					<TextInput
						label={label}
						value={value}
						onChange={onChangeUrl}
						placeholder="/images/... or https://res.cloudinary.com/..."
					/>
				</div>
				<div className="flex shrink-0 items-center gap-2">
					<button
						type="button"
						onClick={() => setPickerOpen(true)}
						className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-ink px-4 text-xs font-medium text-white hover:bg-brand-teal"
					>
						<ImageIcon className="size-3.5" aria-hidden="true" />
						Choose Media
					</button>
					{value.trim().length > 0 ? (
						<button
							type="button"
							onClick={handleRemoveMedia}
							aria-label={`Remove ${label}`}
							className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[10px] border border-brand-coral/35 bg-white px-3 text-xs font-medium text-brand-coral hover:bg-brand-coral/10"
						>
							<Trash2 className="size-3.5" aria-hidden="true" />
							Remove
						</button>
					) : null}
				</div>
			</div>

			{onChangeAlt !== undefined ? (
				<TextInput
					label="Accessible Alt Text"
					value={altValue ?? ""}
					onChange={onChangeAlt}
					placeholder="Describe the image for screen readers"
				/>
			) : null}

			{isRenderableMediaUrl(value) ? (
				<div
					className={cn(
						"relative overflow-hidden rounded-[12px] border border-ink/10 bg-white",
						isVideoMediaUrl(value) ? "aspect-video w-full max-w-[320px]" : "h-28 w-44",
					)}
				>
					{isVideoMediaUrl(value) ? (
						<BrandVideoPlayer src={value} alt={altValue || label} mode="player" />
					) : (
						<Image
							src={value}
							alt={altValue || label}
							fill
							sizes="176px"
							className="object-cover"
							unoptimized={value.startsWith("http")}
						/>
					)}
				</div>
			) : null}

			<CloudinaryPickerModal
				open={pickerOpen}
				defaultFolder={defaultFolder}
				onClose={() => setPickerOpen(false)}
				onSelect={(asset) => {
					if (onSelectAsset) {
						onSelectAsset(asset);
					} else {
						onChangeUrl(asset.secureUrl);
						if (onChangeAlt && asset.altText) {
							onChangeAlt(asset.altText);
						}
					}
					setPickerOpen(false);
				}}
				onDeletedAsset={(deletedUrl) => {
					if (value === deletedUrl) {
						handleRemoveMedia();
					}
				}}
			/>
		</div>
	);
}

/** Manages an array of plain strings with explicit add/remove controls and stable keys. */
export function StringListEditor({
	label,
	items,
	onChange,
	addLabel = "Add item",
}: {
	label: string;
	items: string[];
	onChange: (next: string[]) => void;
	addLabel?: string;
}) {
	const [rowKeys, setRowKeys] = useState<string[]>(() =>
		items.map(
			(item, pos) => `item-${pos}-${item.slice(0, 8)}-${Math.random().toString(36).slice(2, 6)}`,
		),
	);

	function handleUpdate(targetPos: number, nextValue: string) {
		onChange(items.map((item, pos) => (pos === targetPos ? nextValue : item)));
	}

	function handleRemove(targetPos: number) {
		if (items.length <= 1) {
			return;
		}
		setRowKeys((prev) => prev.filter((_, pos) => pos !== targetPos));
		onChange(items.filter((_, pos) => pos !== targetPos));
	}

	function handleAdd() {
		setRowKeys((prev) => [...prev, `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`]);
		onChange([...items, "New item"]);
	}

	return (
		<div className="space-y-2.5">
			<div className="flex items-center justify-between">
				<span className="text-xs font-semibold tracking-wide text-ink/80 uppercase">{label}</span>
				<button
					type="button"
					onClick={handleAdd}
					className="inline-flex items-center gap-1 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal hover:text-white"
				>
					<Plus className="size-3.5" aria-hidden="true" />
					{addLabel}
				</button>
			</div>

			<div className="space-y-2">
				{items.map((item, pos) => {
					const rowKey = rowKeys[pos] ?? `fallback-${pos}`;
					return (
						<div key={rowKey} className="flex items-center gap-2">
							<input
								type="text"
								value={item}
								onChange={(e) => handleUpdate(pos, e.target.value)}
								aria-label={`${label} entry ${pos + 1}`}
								className={ADMIN_INPUT_CLASS}
							/>
							<button
								type="button"
								disabled={items.length <= 1}
								onClick={() => handleRemove(pos)}
								aria-label={`Remove ${label} entry`}
								className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-ink/10 text-ink-muted hover:border-brand-coral hover:text-brand-coral disabled:opacity-30"
							>
								<Trash2 className="size-4" aria-hidden="true" />
							</button>
						</div>
					);
				})}
			</div>
		</div>
	);
}
