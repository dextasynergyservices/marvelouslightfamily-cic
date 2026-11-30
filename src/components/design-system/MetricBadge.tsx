import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { TAG_TONES, type TagTone } from "./tokens";

export interface MetricBadgeProps {
	value: string;
	label: string;
	tone?: TagTone;
	icon?: LucideIcon;
	className?: string;
}

/** Compact metric/schedule badge displaying a key figure or day alongside its descriptor. */
export function MetricBadge({
	value,
	label,
	tone = "ice",
	icon: Icon,
	className,
}: MetricBadgeProps) {
	return (
		<div
			className={cn(
				"inline-flex items-center gap-3 rounded-[16px] px-4 py-2.5",
				TAG_TONES[tone],
				className,
			)}
		>
			{Icon ? <Icon className="size-4 shrink-0 opacity-85" aria-hidden="true" /> : null}
			<div className="flex flex-col text-left">
				<span className="text-sm font-semibold leading-tight">{value}</span>
				<span className="text-[11px] opacity-75 leading-tight">{label}</span>
			</div>
		</div>
	);
}
