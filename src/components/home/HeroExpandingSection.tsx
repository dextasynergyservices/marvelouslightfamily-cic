"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeartHandshake, ShieldCheck, Sparkles, TrendingUp, Users } from "lucide-react";
import { useRef } from "react";
import { AccentHeadline, PillButton } from "@/components/design-system";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { cn } from "@/lib/utils";

const SUPPORTED_BY_CHIPS = [
	{ label: "The National Lottery Community Fund", icon: HeartHandshake },
	{ label: "Sensory-Friendly", icon: Sparkles },
	{ label: "DBS Checked Team", icon: ShieldCheck },
	{ label: "Birmingham Community", icon: Users },
] as const;

export interface HeroExpandingSectionProps {
	videoUrl?: string | null;
}

/**
 * Roveia-matched full-width framed Hero (`16px` white outer gutters) with desktop
 * scroll-expanding video: locks `mediaWrapRef` to the center column placeholder bounds
 * so headline text never overlaps, then scrubs to fill 100% of the Hero frame on scroll.
 */
export function HeroExpandingSection({ videoUrl }: HeroExpandingSectionProps) {
	const trackRef = useRef<HTMLElement>(null);
	const heroCardRef = useRef<HTMLDivElement>(null);
	const placeholderRef = useRef<HTMLDivElement>(null);
	const mediaWrapRef = useRef<HTMLDivElement>(null);
	const scrimRef = useRef<HTMLDivElement>(null);
	const { effectiveCalmMode } = useCalmMode();

	useGSAP(
		() => {
			if (effectiveCalmMode || typeof window.matchMedia !== "function") {
				return;
			}

			if (
				!trackRef.current ||
				!heroCardRef.current ||
				!placeholderRef.current ||
				!mediaWrapRef.current ||
				!scrimRef.current
			) {
				return;
			}

			gsap.registerPlugin(ScrollTrigger);

			const track = trackRef.current;
			const heroCard = heroCardRef.current;
			const placeholder = placeholderRef.current;
			const mediaWrap = mediaWrapRef.current;
			const scrim = scrimRef.current;

			const mm = gsap.matchMedia();

			mm.add("(min-width: 1024px) and (pointer: fine)", () => {
				const measureBox = () => {
					const cardRect = heroCard.getBoundingClientRect();
					const boxRect = placeholder.getBoundingClientRect();
					return {
						top: boxRect.top - cardRect.top,
						left: boxRect.left - cardRect.left,
						width: boxRect.width,
						height: boxRect.height,
					};
				};

				const initial = measureBox();
				gsap.set(placeholder, { opacity: 0 });
				gsap.set(mediaWrap, {
					opacity: 1,
					top: initial.top,
					left: initial.left,
					width: initial.width,
					height: initial.height,
					borderRadius: "20px",
				});

				const inkElements = track.querySelectorAll<HTMLElement>("[data-hero-ink]");
				const mutedElements = track.querySelectorAll<HTMLElement>("[data-hero-muted]");

				const timeline = gsap.timeline({
					scrollTrigger: {
						trigger: track,
						start: "top top",
						end: "bottom bottom",
						scrub: 0.5,
						invalidateOnRefresh: true,
					},
				});

				timeline
					.fromTo(
						mediaWrap,
						{
							top: () => measureBox().top,
							left: () => measureBox().left,
							width: () => measureBox().width,
							height: () => measureBox().height,
							borderRadius: "20px",
						},
						{
							top: 0,
							left: 0,
							width: "100%",
							height: "100%",
							borderRadius: "24px",
							ease: "none",
						},
						0,
					)
					.to(
						scrim,
						{
							opacity: 0.62,
							ease: "none",
						},
						0.1,
					)
					.to(
						inkElements,
						{
							color: "#f2f2f2",
							ease: "none",
						},
						0.2,
					)
					.to(
						mutedElements,
						{
							color: "rgba(255, 255, 255, 0.78)",
							ease: "none",
						},
						0.2,
					);
			});

			return () => {
				mm.revert();
			};
		},
		{ scope: trackRef, dependencies: [effectiveCalmMode] },
	);

	return (
		<section
			ref={trackRef}
			className={cn("px-2 pt-2 pb-2 sm:px-4 sm:pt-4", !effectiveCalmMode && "lg:h-[210vh]")}
		>
			<div
				ref={heroCardRef}
				className="relative mx-auto flex min-h-[calc(100svh-16px)] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-b from-white via-[#eef7fd] to-[#cfe8fb] px-5 pt-24 pb-8 sm:px-8 sm:pt-28 sm:pb-9 lg:sticky lg:top-4 lg:h-[calc(100svh-32px)] lg:min-h-0 lg:px-14 lg:pt-28 lg:pb-8"
			>
				{/* Expanding Full-Screen Media Overlay (positioned via placeholder bounds on desktop) */}
				<div
					ref={mediaWrapRef}
					data-cursor-label="Explore ↗"
					className="pointer-events-none absolute top-0 left-0 z-0 hidden overflow-hidden rounded-[20px] opacity-0 shadow-[0_24px_60px_rgba(0,40,112,0.2)] lg:pointer-events-auto lg:block"
				>
					<MediaSurface videoUrl={videoUrl} />
					<div
						ref={scrimRef}
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 bg-[#0d111a] opacity-0"
					/>
				</div>

				{/* Tier 1: Centered Display Headline */}
				<div className="relative z-10 mx-auto w-full max-w-[1160px] text-center">
					<AccentHeadline
						as="h1"
						size="display"
						text="Creating spaces where every child is valued, supported and able to thrive"
						accentPhrase="every child"
						accentTone="teal"
						className="text-[35px] leading-[1.1] tracking-[-1.8px] text-ink sm:text-[46px] lg:text-[clamp(44px,4.2vw,66px)] lg:tracking-[-2px]"
					/>
				</div>

				{/* Tier 2: Desktop 3-Column Split / Mobile Single-Column Centered Stack */}
				<div className="relative z-10 mx-auto my-6 grid w-full max-w-[1320px] grid-cols-1 items-center gap-6 lg:my-4 lg:grid-cols-12 lg:gap-8">
					{/* Left Metric Column (hidden on mobile like Roveia) */}
					<div className="hidden flex-col items-start text-left lg:col-span-3 lg:flex">
						<TrendingUp className="mb-3 size-5 text-brand-teal" aria-hidden="true" />
						<p
							data-hero-ink=""
							className="text-[52px] font-normal leading-[1.05] tracking-[-2px] text-ink xl:text-[64px]"
						>
							100%
						</p>
						<p data-hero-ink="" className="mt-2 text-base font-normal text-ink">
							Inclusive &amp; strengths-based
						</p>
						<p data-hero-muted="" className="mt-0.5 text-sm text-ink-muted">
							Across every SEND family session
						</p>
					</div>

					{/* Center Media Placeholder (physical space reservation prevents any headline collision) */}
					<div className="order-3 lg:order-none lg:col-span-6">
						<div
							ref={placeholderRef}
							data-cursor-label="Explore ↗"
							className="relative mx-auto aspect-[16/10] w-full max-w-[580px] overflow-hidden rounded-[20px] shadow-[0_20px_50px_rgba(0,40,112,0.18)] lg:aspect-[16/9]"
						>
							<MediaSurface videoUrl={videoUrl} />
						</div>
					</div>

					{/* Right Subtitle + Primary Pill CTA */}
					<div className="order-2 flex flex-col items-center text-center lg:order-none lg:col-span-3 lg:items-start lg:text-left">
						<p
							data-hero-muted=""
							className="max-w-[290px] text-[15px] leading-relaxed text-ink-muted sm:text-base lg:max-w-[230px]"
						>
							Sensory play. Creative arts. Parent workshops. Supportive community.
						</p>
						<PillButton
							href="/programmes/brilliant-minds-family-hub"
							variant="primary"
							size="lg"
							showArrow
							cursorLabel="Join ↗"
							className="mt-6 h-[52px] w-full lg:mt-5 lg:w-auto lg:min-w-[200px]"
						>
							Get Started
						</PillButton>
					</div>
				</div>

				{/* Tier 3: Bottom Trust Strip (2-col grid on mobile, inline flex row on desktop) */}
				<div className="relative z-10 flex flex-col items-center gap-3 pt-2 text-xs lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-5 lg:gap-y-2.5">
					<span data-hero-muted="" className="text-sm font-normal text-ink-muted lg:text-xs">
						Supported by:
					</span>
					<div className="grid w-full max-w-sm grid-cols-2 gap-x-4 gap-y-3 lg:flex lg:w-auto lg:max-w-none lg:flex-wrap lg:items-center lg:justify-center lg:gap-x-5 lg:gap-y-2.5">
						{SUPPORTED_BY_CHIPS.map((item) => {
							const Icon = item.icon;
							return (
								<span
									key={item.label}
									data-hero-ink=""
									className="inline-flex items-center gap-2 font-medium text-ink"
								>
									<span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
										<Icon className="size-3" aria-hidden="true" />
									</span>
									<span className="leading-tight">{item.label}</span>
								</span>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}

function MediaSurface({ videoUrl }: { videoUrl?: string | null }) {
	if (videoUrl) {
		return (
			<video src={videoUrl} autoPlay muted loop playsInline className="size-full object-cover" />
		);
	}

	return (
		<div className="relative size-full bg-gradient-to-br from-[#001f5c] via-[#006870] to-[#018ad8]">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-10 right-8 size-48 rounded-full bg-brand-gold/30 blur-3xl"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute bottom-0 left-6 size-56 rounded-full bg-brand-sky/35 blur-3xl"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.2),transparent_58%)]"
			/>
		</div>
	);
}
