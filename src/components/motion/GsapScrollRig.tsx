"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type ReactNode, useRef } from "react";
import { useCalmMode } from "@/components/providers/CalmModeProvider";

export interface GsapScrollRigProps {
	children: ReactNode;
	className?: string;
}

/**
 * Animates `[data-reveal]` children gently on desktop scroll when Calm Mode is off;
 * falls back immediately to static visibility in Calm Mode or reduced-motion environments.
 */
export function GsapScrollRig({ children, className }: GsapScrollRigProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const { effectiveCalmMode } = useCalmMode();

	useGSAP(
		() => {
			if (effectiveCalmMode || typeof window.matchMedia !== "function") {
				return;
			}

			const desktopQuery = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
			if (!desktopQuery.matches || !containerRef.current) {
				return;
			}

			const targets = containerRef.current.querySelectorAll<HTMLElement>("[data-reveal]");
			if (targets.length === 0) {
				return;
			}

			gsap.registerPlugin(ScrollTrigger);
			gsap.from(targets, {
				opacity: 0,
				y: 22,
				duration: 0.65,
				stagger: 0.08,
				ease: "power2.out",
				clearProps: "transform,opacity",
				scrollTrigger: {
					trigger: containerRef.current,
					start: "top 86%",
					once: true,
				},
			});
		},
		{ scope: containerRef, dependencies: [effectiveCalmMode] },
	);

	return (
		<div ref={containerRef} className={className}>
			{children}
		</div>
	);
}
