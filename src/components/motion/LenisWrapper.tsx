"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { useCalmMode } from "@/components/providers/CalmModeProvider";

gsap.registerPlugin(ScrollTrigger);

export interface LenisWrapperProps {
	enabled?: boolean;
}

/**
 * Enables smooth desktop scrolling (`>= 1024px` + fine pointer) synced with GSAP `ScrollTrigger`.
 * Automatically stays inactive on touch viewports and whenever Calm Mode / reduced motion is active.
 */
export function LenisWrapper({ enabled = true }: LenisWrapperProps) {
	const { effectiveCalmMode } = useCalmMode();

	useEffect(() => {
		if (!enabled || effectiveCalmMode || typeof window.matchMedia !== "function") {
			return;
		}

		const desktopQuery = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
		if (!desktopQuery.matches) {
			return;
		}

		const lenis = new Lenis({
			duration: 1.05,
			smoothWheel: true,
			easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
		});

		const onScroll = () => {
			ScrollTrigger.update();
		};
		lenis.on("scroll", onScroll);

		const onTick = (time: number) => {
			lenis.raf(time * 1000);
		};
		gsap.ticker.add(onTick);
		gsap.ticker.lagSmoothing(0);

		return () => {
			gsap.ticker.remove(onTick);
			lenis.off("scroll", onScroll);
			lenis.destroy();
		};
	}, [enabled, effectiveCalmMode]);

	return null;
}
