"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import type { z } from "zod";
import { AccentHeadline, SmartMedia } from "@/components/design-system";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { isRenderableMediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import type { pillarWheelSchema } from "@/lib/validators/sections";

export type PillarsValuesContent = z.infer<typeof pillarWheelSchema>;

/**
 * Roveia Section 3 (Dark Atmospheric Pillar Wheel — `steps/32/media_0.png`):
 * Desktop pins the `#001845` rounded frame (`lg:h-[360vh]`) and cycles cleanly through
 * all 5 Core Values as the user scrolls, finishing on the last value before unpinning.
 * Mobile uses pill tabs; Calm Mode disables scroll pinning.
 */
export function PillarsValuesSection({ data }: { data: PillarsValuesContent }) {
	const [activeIndex, setActiveIndex] = useState(0);
	const trackRef = useRef<HTMLElement>(null);
	const { effectiveCalmMode } = useCalmMode();
	const activePillar = data.pillars[activeIndex] ?? data.pillars[0];
	const pillarCount = data.pillars.length;

	useGSAP(
		() => {
			if (effectiveCalmMode || pillarCount <= 1 || typeof window.matchMedia !== "function") {
				return;
			}

			const track = trackRef.current;
			if (!track) {
				return;
			}

			gsap.registerPlugin(ScrollTrigger);
			const mm = gsap.matchMedia();

			mm.add("(min-width: 1024px) and (pointer: fine)", () => {
				ScrollTrigger.create({
					trigger: track,
					start: "top top",
					end: "bottom bottom",
					scrub: true,
					onUpdate: (self) => {
						const nextIndex = Math.min(
							pillarCount - 1,
							Math.max(0, Math.floor(self.progress * pillarCount)),
						);
						setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
					},
				});
			});

			return () => {
				mm.revert();
			};
		},
		{ scope: trackRef, dependencies: [effectiveCalmMode, pillarCount] },
	);

	if (!activePillar) {
		return null;
	}

	return (
		<section
			ref={trackRef}
			className={cn("px-3 py-2 sm:px-4", !effectiveCalmMode && pillarCount > 1 && "lg:h-[360vh]")}
		>
			<div className="relative flex min-h-[560px] w-full items-center overflow-hidden rounded-[24px] bg-brand-midnight px-5 py-14 text-white sm:px-8 sm:py-18 lg:sticky lg:top-4 lg:h-[calc(100svh-32px)] lg:min-h-0 lg:px-14">
				{isRenderableMediaUrl(activePillar.imageUrl) ? (
					<div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
						<SmartMedia
							src={activePillar.imageUrl}
							alt={activePillar.title}
							videoMode="card"
							fill
							sizes="(max-width: 1024px) 100vw, 1320px"
							className="object-cover opacity-35 transition-opacity duration-500"
						/>
						<div className="absolute inset-0 bg-gradient-to-r from-[#001845]/95 via-[#001845]/82 to-[#001845]/72" />
					</div>
				) : null}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -top-24 right-10 size-96 rounded-full bg-brand-teal/20 blur-[100px]"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -bottom-24 left-12 size-80 rounded-full bg-brand-sky/15 blur-[90px]"
				/>

				<div className="relative z-10 mx-auto w-full max-w-[1320px] space-y-10">
					<AccentHeadline
						as="h2"
						size="h3"
						text={data.heading}
						accentPhrase="Thrive"
						accentTone="gold"
						className="font-light text-brand-ice/80"
					/>

					{/* Mobile Pill Tabs */}
					<div className="flex flex-wrap gap-2 lg:hidden" role="tablist" aria-label="Core values">
						{data.pillars.map((pillar, index) => {
							const selected = index === activeIndex;
							return (
								<button
									key={pillar.title}
									type="button"
									role="tab"
									aria-selected={selected}
									onClick={() => setActiveIndex(index)}
									className={cn(
										"rounded-full px-4 py-2 text-xs font-semibold transition-colors",
										selected
											? "bg-brand-gold text-brand-navy"
											: "bg-white/10 text-white hover:bg-white/20",
									)}
								>
									{pillar.title}
								</button>
							);
						})}
					</div>

					{/* Desktop Scroll-Synced Opacity-Stepped Editorial Wheel */}
					<div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
						<div className="hidden flex-col items-start space-y-2 lg:col-span-5 lg:flex">
							{data.pillars.map((pillar, index) => {
								const selected = index === activeIndex;
								const distance = Math.abs(index - activeIndex);
								const opacityClass = selected
									? "text-white"
									: distance === 1
										? "text-white/40 hover:text-white/75"
										: distance === 2
											? "text-white/25 hover:text-white/60"
											: "text-white/15 hover:text-white/50";

								return (
									<button
										key={pillar.title}
										type="button"
										onClick={() => setActiveIndex(index)}
										className={cn(
											"text-left text-[40px] font-light leading-[1.2] tracking-[-1px] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky xl:text-[48px]",
											opacityClass,
										)}
									>
										{pillar.title}
									</button>
								);
							})}
						</div>

						<div className="space-y-5 lg:col-span-7">
							<p className="text-xs font-semibold tracking-widest text-brand-gold uppercase">
								{activePillar.tag}
							</p>
							<h3 className="text-3xl font-light tracking-[-0.8px] text-white sm:text-[42px]">
								{activePillar.title}
							</h3>
							<p className="max-w-xl text-base leading-relaxed text-brand-ice/80 sm:text-lg">
								{activePillar.description}
							</p>
							<div className="flex items-center gap-2 pt-3">
								{data.pillars.map((pillar, index) => (
									<span
										key={pillar.title}
										className={cn(
											"h-1 rounded-full transition-all duration-300",
											index === activeIndex ? "w-10 bg-brand-gold" : "w-4 bg-white/20",
										)}
									/>
								))}
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
