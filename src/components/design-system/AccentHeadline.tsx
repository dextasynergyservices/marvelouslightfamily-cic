import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { HEADING_SCALE, type HeadingScale } from "./tokens";

export type AccentTone = "teal" | "sky" | "gold";

const ACCENT_TONE_CLASSES: Record<AccentTone, string> = {
	teal: "text-brand-teal",
	sky: "text-brand-sky",
	gold: "text-brand-gold",
};

export interface AccentHeadlineProps
	extends Omit<ComponentPropsWithoutRef<"h1">, "children" | "className" | "id"> {
	id?: string;
	text: string;
	accentPhrase?: string | null;
	as?: "h1" | "h2" | "h3" | "h4";
	size?: HeadingScale;
	accentTone?: AccentTone;
	className?: string;
}

/**
 * Renders CMS headlines safely, highlighting the first case-insensitive occurrence
 * of `accentPhrase` in brand teal, sky, or gold without HTML string injection.
 */
export function AccentHeadline({
	id,
	text,
	accentPhrase,
	as: Tag = "h2",
	size = "h2",
	accentTone = "teal",
	className,
	...rest
}: AccentHeadlineProps) {
	const trimmedAccent = accentPhrase?.trim();
	const baseClassName = cn(HEADING_SCALE[size], className);

	if (!trimmedAccent) {
		return (
			<Tag id={id} className={baseClassName} {...rest}>
				{text}
			</Tag>
		);
	}

	const lowerText = text.toLowerCase();
	const matchIndex = lowerText.indexOf(trimmedAccent.toLowerCase());

	if (matchIndex === -1) {
		return (
			<Tag id={id} className={baseClassName} {...rest}>
				{text}
			</Tag>
		);
	}

	const before = text.slice(0, matchIndex);
	const matched = text.slice(matchIndex, matchIndex + trimmedAccent.length);
	const after = text.slice(matchIndex + trimmedAccent.length);

	return (
		<Tag id={id} className={baseClassName} {...rest}>
			{before}
			<span className={ACCENT_TONE_CLASSES[accentTone]}>{matched}</span>
			{after}
		</Tag>
	);
}
