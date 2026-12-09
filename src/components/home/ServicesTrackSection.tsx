"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import type { z } from "zod";
import { PillButton, resolveLucideIcon, ServiceTagPill } from "@/components/design-system";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { cn } from "@/lib/utils";
import type { servicesTrackSchema } from "@/lib/validators/sections";

export type ServicesTrackContent = z.infer<typeof servicesTrackSchema>;

export interface HomeServiceCardItem {
	hiring?: boolean;
	id: string;
	slug: string;
	title: string;
	shortDescription: string;
	iconName: string | null;
	activityPillsJson: string[];
}

export interface ServicesTrackSectionProps {
	data: ServicesTrackContent;
	services: HomeServiceCardItem[];
}

/**
 * Roveia Section 5 (Horizontal Track — `steps/59/media_0.png`):
 * Near-square `24px`-rounded `#F2F2F2` cards with generous upper illustration/icon breathing room
 * transitioning cleanly to `#EAF6FC` ice-sky hover tint across all 7 published services.
 */
export function ServicesTrackSection({ data, services }: ServicesTrackSectionProps) {
	const wrapperRef = useRef<HTMLElement>(null);
	const trackRef = useRef<HTMLDivElement>(null);
	const { effectiveCalmMode } = useCalmMode();

	useGSAP(
		() => {
			if (effectiveCalmMode || typeof window.matchMedia !== "function") {
				return;
			}

			const wrapper = wrapperRef.current;
			const track = trackRef.current;
			if (!wrapper || !track) {
				return;
			}

			gsap.registerPlugin(ScrollTrigger);
			const mm = gsap.matchMedia();

			mm.add("(min-width: 1024px) and (pointer: fine)", () => {
				const containerWidth = track.parentElement?.clientWidth ?? wrapper.clientWidth;
				const getScrollAmount = () => Math.max(0, track.scrollWidth - containerWidth);

				if (getScrollAmount() <= 20) {
					return;
				}

				gsap.to(track, {
					x: () => -getScrollAmount(),
					ease: "none",
					scrollTrigger: {
						trigger: wrapper,
						start: "top 110px",
						end: () => `+=${getScrollAmount()}`,
						pin: true,
						scrub: 0.6,
						invalidateOnRefresh: true,
					},
				});
			});

			return () => {
				mm.revert();
			};
		},
		{ scope: wrapperRef, dependencies: [effectiveCalmMode, services.length] },
	);

	return (
		<section
			ref={wrapperRef}
			className="overflow-hidden bg-white px-4 py-16 sm:px-8 sm:py-24 lg:px-14"
		>
			<div className="mx-auto max-w-[1320px]">
				<div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							{data.eyebrow}
						</p>
						{data.subtitle ? (
							<h2 className="mt-2 max-w-2xl text-2xl font-light tracking-[-0.5px] text-ink sm:text-4xl">
								{data.subtitle}
							</h2>
						) : null}
					</div>
					{data.cta ? (
						<PillButton href={data.cta.href} variant="outline" size="md" showArrow>
							{data.cta.label}
						</PillButton>
					) : null}
				</div>

				<div
					ref={trackRef}
					className={cn(
						"grid grid-cols-1 gap-5 sm:grid-cols-2",
						effectiveCalmMode ? "lg:grid-cols-3" : "lg:flex lg:w-max lg:flex-nowrap",
					)}
				>
					{services.map((service) => {
						const Icon = resolveLucideIcon(service.iconName);
						return (
							<Link
								key={service.id}
								href={`/services/${service.slug}`}
								data-cursor-label="Explore ↗"
								className={cn(
									"group flex flex-col justify-between rounded-[24px] bg-smoke p-7 transition-colors duration-200 hover:bg-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky sm:p-8",
									!effectiveCalmMode && "lg:min-h-[450px] lg:w-[440px] lg:shrink-0",
								)}
							>
								<div className="flex items-start justify-between">
									<div className="flex size-24 items-center justify-center rounded-full bg-white text-ink/70 shadow-2xs transition-colors duration-200 group-hover:bg-white group-hover:text-brand-teal">
										<Icon className="size-10 stroke-[1.5]" aria-hidden="true" />
									</div>
									<ArrowUpRight
										className="size-5 text-ink/30 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-teal"
										aria-hidden="true"
									/>
								</div>

								<div className="mt-8 space-y-4">
									<h3 className="text-[26px] font-light leading-[1.2] tracking-[-0.5px] text-ink sm:text-[30px]">
										{service.title}
									</h3>

									<div className="flex flex-wrap gap-1.5">
										{service.activityPillsJson.slice(0, 3).map((pill) => (
											<ServiceTagPill
												key={pill}
												label={pill}
												tone="neutral"
												className="bg-black/[0.05] text-ink/75 group-hover:bg-white/90"
											/>
										))}
									</div>

									<p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
										{service.shortDescription}
									</p>
								</div>
							</Link>
						);
					})}
				</div>
			</div>
		</section>
	);
}
