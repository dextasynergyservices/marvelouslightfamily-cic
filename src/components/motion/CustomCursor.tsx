"use client";

import gsap from "gsap";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { cn } from "@/lib/utils";

export interface CustomCursorProps {
	enabled?: boolean;
}

/**
 * Roveia-style desktop accent cursor powered by `gsap.quickTo` (60fps):
 * displays a crisp `#008088` `+` mark by default and morphs into a pill label
 * over `[data-cursor-label]` interactive cards. Hidden on touch/Calm Mode.
 */
export function CustomCursor({ enabled = true }: CustomCursorProps) {
	const { effectiveCalmMode } = useCalmMode();
	const cursorRef = useRef<HTMLDivElement>(null);
	const [isVisible, setIsVisible] = useState(false);
	const [label, setLabel] = useState<string | null>(null);
	const [isActiveDesktop, setIsActiveDesktop] = useState(false);

	useEffect(() => {
		if (!enabled || effectiveCalmMode || typeof window.matchMedia !== "function") {
			setIsActiveDesktop(false);
			return;
		}

		const desktopQuery = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
		const syncDesktop = () => setIsActiveDesktop(desktopQuery.matches);
		syncDesktop();

		desktopQuery.addEventListener("change", syncDesktop);
		return () => desktopQuery.removeEventListener("change", syncDesktop);
	}, [enabled, effectiveCalmMode]);

	useEffect(() => {
		if (!isActiveDesktop || !cursorRef.current) {
			return;
		}

		const element = cursorRef.current;
		const moveX = gsap.quickTo(element, "x", { duration: 0.22, ease: "power3.out" });
		const moveY = gsap.quickTo(element, "y", { duration: 0.22, ease: "power3.out" });

		const onPointerMove = (event: PointerEvent) => {
			setIsVisible(true);
			moveX(event.clientX + 14);
			moveY(event.clientY + 14);

			const target = event.target as HTMLElement | null;
			const labeled = target?.closest<HTMLElement>("[data-cursor-label]");
			setLabel(labeled?.dataset.cursorLabel ?? null);
		};

		const onPointerLeave = () => {
			setIsVisible(false);
			setLabel(null);
		};

		window.addEventListener("pointermove", onPointerMove, { passive: true });
		document.documentElement.addEventListener("mouseleave", onPointerLeave);

		return () => {
			window.removeEventListener("pointermove", onPointerMove);
			document.documentElement.removeEventListener("mouseleave", onPointerLeave);
		};
	}, [isActiveDesktop]);

	if (!isActiveDesktop) {
		return null;
	}

	return (
		<div
			ref={cursorRef}
			aria-hidden="true"
			className={cn(
				"pointer-events-none fixed top-0 left-0 z-[90] transition-opacity duration-150",
				isVisible ? "opacity-100" : "opacity-0",
			)}
		>
			{label ? (
				<span className="inline-flex items-center rounded-full bg-brand-teal px-3 py-1 text-[11px] font-semibold text-white shadow-md">
					{label}
				</span>
			) : (
				<span className="flex size-6 items-center justify-center rounded-full bg-brand-teal/90 text-white shadow-sm">
					<Plus className="size-3.5" />
				</span>
			)}
		</div>
	);
}
