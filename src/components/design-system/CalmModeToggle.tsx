"use client";

import { MoonStar, Sparkles } from "lucide-react";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { cn } from "@/lib/utils";

export interface CalmModeToggleProps {
	variant?: "light" | "navy";
	className?: string;
}

/**
 * SEND-friendly accessibility toggle allowing families to pause animations,
 * custom cursor motion, and smooth scrolling across the site.
 */
export function CalmModeToggle({ variant = "light", className }: CalmModeToggleProps) {
	const { calmMode, effectiveCalmMode, toggleCalmMode } = useCalmMode();

	const surfaceClass =
		variant === "navy"
			? "border-white/20 bg-white/10 text-white hover:bg-white/20"
			: "border-ink/15 bg-white text-ink hover:bg-card-hover";

	return (
		<button
			type="button"
			onClick={toggleCalmMode}
			aria-pressed={effectiveCalmMode}
			className={cn(
				"inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky",
				surfaceClass,
				className,
			)}
		>
			{effectiveCalmMode ? (
				<MoonStar className="size-3.5 shrink-0 text-brand-teal" aria-hidden="true" />
			) : (
				<Sparkles className="size-3.5 shrink-0 text-brand-teal" aria-hidden="true" />
			)}
			<span>{calmMode || effectiveCalmMode ? "Calm Mode: On" : "Calm Mode"}</span>
		</button>
	);
}
