import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PILL_VARIANTS, type PillVariant } from "./tokens";

export type PillSize = "sm" | "md" | "lg";

const PILL_SIZES: Record<PillSize, string> = {
	sm: "min-h-9 px-4 py-1.5 text-xs",
	md: "min-h-11 px-5 py-2.5 text-sm",
	lg: "min-h-12 px-7 py-3 text-base",
};

export interface PillButtonProps {
	children: ReactNode;
	href?: string;
	onClick?: () => void;
	type?: "button" | "submit" | "reset";
	variant?: PillVariant;
	size?: PillSize;
	icon?: LucideIcon;
	showArrow?: boolean;
	cursorLabel?: string;
	disabled?: boolean;
	className?: string;
	ariaLabel?: string;
}

/**
 * Primary Roveia-styled rounded-full pill button supporting Next.js `<Link>` navigation
 * or native `<button>` actions with optional Lucide icon and desktop custom cursor tag.
 */
export function PillButton({
	children,
	href,
	onClick,
	type = "button",
	variant = "primary",
	size = "md",
	icon: Icon,
	showArrow = false,
	cursorLabel,
	disabled = false,
	className,
	ariaLabel,
}: PillButtonProps) {
	const classes = cn(
		"inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
		PILL_VARIANTS[variant],
		PILL_SIZES[size],
		className,
	);

	const content = (
		<>
			{Icon ? <Icon className="size-4 shrink-0" aria-hidden="true" /> : null}
			<span>{children}</span>
			{showArrow ? <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /> : null}
		</>
	);

	if (href) {
		return (
			<Link href={href} className={classes} aria-label={ariaLabel} data-cursor-label={cursorLabel}>
				{content}
			</Link>
		);
	}

	return (
		<button
			type={type}
			onClick={onClick}
			disabled={disabled}
			className={classes}
			aria-label={ariaLabel}
			data-cursor-label={cursorLabel}
		>
			{content}
		</button>
	);
}
