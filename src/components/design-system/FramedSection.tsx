import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SURFACE_STYLES, type SurfaceTone } from "./tokens";

export interface FramedSectionProps {
	id?: string;
	surface?: SurfaceTone;
	className?: string;
	innerClassName?: string;
	ariaLabelledBy?: string;
	children: ReactNode;
}

/**
 * Roveia-inspired framed canvas section: `16px` outer white gutter framing a
 * `24px`-rounded inner surface container across mobile and desktop viewports.
 */
export function FramedSection({
	id,
	surface = "smoke",
	className,
	innerClassName,
	ariaLabelledBy,
	children,
}: FramedSectionProps) {
	return (
		<section
			id={id}
			aria-labelledby={ariaLabelledBy}
			className={cn("px-3 py-2 sm:px-4", className)}
		>
			<div
				className={cn(
					"w-full overflow-hidden rounded-[24px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14 lg:py-20",
					SURFACE_STYLES[surface],
					innerClassName,
				)}
			>
				<div className="mx-auto w-full max-w-[1320px]">{children}</div>
			</div>
		</section>
	);
}
