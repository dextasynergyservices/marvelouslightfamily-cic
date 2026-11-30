"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type ReactNode, useRef } from "react";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { cn } from "@/lib/utils";

export interface AboutRevealProps {
	children: ReactNode;
	className?: string;
}

/**
 * Roveia-style editorial scroll reveal wrapper for `/about` sections.
 * Respects Calm Mode and `prefers-reduced-motion` without hiding initial content on fast scrolls.
 */
export function AboutReveal({ children, className }: AboutRevealProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const { effectiveCalmMode } = useCalmMode();

	useGSAP(
		() => {
			if (effectiveCalmMode || !containerRef.current) {
				return;
			}

			gsap.registerPlugin(ScrollTrigger);

			const targets = containerRef.current.querySelectorAll<HTMLElement>("[data-reveal]");
			const elements = targets.length > 0 ? Array.from(targets) : [containerRef.current];

			gsap.fromTo(
				elements,
				{ autoAlpha: 0, y: 24 },
				{
					autoAlpha: 1,
					y: 0,
					duration: 0.7,
					stagger: 0.08,
					ease: "power3.out",
					clearProps: "transform,opacity,visibility",
					scrollTrigger: {
						trigger: containerRef.current,
						start: "top 86%",
						once: true,
					},
				},
			);
		},
		{ scope: containerRef, dependencies: [effectiveCalmMode], revertOnUpdate: true },
	);

	return (
		<div ref={containerRef} className={cn(className)}>
			{children}
		</div>
	);
}
