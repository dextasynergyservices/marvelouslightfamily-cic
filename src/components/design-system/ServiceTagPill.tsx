import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { TAG_TONES, type TagTone } from "./tokens";

export interface ServiceTagPillProps {
	label: string;
	tone?: TagTone;
	icon?: LucideIcon;
	className?: string;
}

/**
 * Compact `8px`-radius Roveia-inspired activity tag pill used for service features,
 * age ranges, schedules, and category markers.
 */
export function ServiceTagPill({
	label,
	tone = "neutral",
	icon: Icon,
	className,
}: ServiceTagPillProps) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium leading-none",
				TAG_TONES[tone],
				className,
			)}
		>
			{Icon ? <Icon className="size-3.5 shrink-0" aria-hidden="true" /> : null}
			<span>{label}</span>
		</span>
	);
}
