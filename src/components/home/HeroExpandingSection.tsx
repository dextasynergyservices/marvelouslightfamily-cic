"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Compass, HeartHandshake, ShieldCheck, TrendingUp, Users } from "lucide-react";
import Image from "next/image";
import { type ReactNode, useRef } from "react";
import type { z } from "zod";
import { AccentHeadline, PillButton, SmartMedia } from "@/components/design-system";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { isRenderableMediaUrl, isVideoMediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import type { heroExpandingSchema } from "@/lib/validators/sections";

export type HeroExpandingContent = z.infer<typeof heroExpandingSchema>;

const DEFAULT_HERO_DATA: HeroExpandingContent = {
	sectionType: "hero_expanding",
	headline: "Creating spaces where every child is valued, supported and able to thrive",
	accentPhrase: "every child",
	subcopy: "Sensory play. Creative arts. Parent workshops. Supportive community.",
	primaryCta: {
		label: "Get Started",
		href: "/programmes/brilliant-minds-family-hub",
	},
	highlightBadge: {
		label: "Inclusive & strengths-based",
		value: "100%",
		caption: "Across every SEND family session",
	},
	media: {
		url: "",
		alt: "Children and families enjoying inclusive activities",
		kind: "video",
	},
	trustBarLabel: "Supported by:",
	trustPartners: [
		{ name: "The National Lottery Community Fund" },
		{ name: "Sensory-Friendly" },
		{ name: "DBS Checked Team" },
		{ name: "Birmingham Community" },
	],
};

const PARTNER_ICONS = [HeartHandshake, Compass, ShieldCheck, Users] as const;

export interface HeroExpandingSectionProps {
	data?: HeroExpandingContent;
	hiringLink?: ReactNode;
}

/**
 * Roveia-matched full-width framed Hero (`16px` white outer gutters) with desktop
 * scroll-expanding media and mobile clean vertical stack, driven dynamically by CMS data.
 */
export function HeroExpandingSection({ data, hiringLink }: HeroExpandingSectionProps) {
	const hero = data ?? DEFAULT_HERO_DATA;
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
					.to(scrim, { opacity: 0.62, ease: "none" }, 0.1)
					.to(inkElements, { color: "#f2f2f2", ease: "none" }, 0.2)
					.to(mutedElements, { color: "rgba(255, 255, 255, 0.78)", ease: "none" }, 0.2);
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
				{/* Expanding Full-Screen Media Overlay */}
				<div
					ref={mediaWrapRef}
					data-cursor-label="Explore ↗"
					className={cn(
						"pointer-events-none absolute top-0 left-0 z-0 hidden overflow-hidden rounded-[20px] opacity-0 shadow-[0_24px_60px_rgba(0,40,112,0.2)]",
						!effectiveCalmMode && "lg:pointer-events-auto lg:block",
					)}
				>
					<HeroMediaSurface media={hero.media} />
					<div
						ref={scrimRef}
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 bg-[#0d111a] opacity-0"
					/>
				</div>

				{/* Tier 1: Centered Display Headline */}
				<div className="relative z-10 mx-auto w-full max-w-[1160px] text-center">
					{hiringLink && <div className="mb-4">{hiringLink}</div>}
					<AccentHeadline
						as="h1"
						size="display"
						text={hero.headline}
						accentPhrase={hero.accentPhrase}
						accentTone="teal"
						data-hero-ink=""
						className="text-[35px] leading-[1.1] tracking-[-1.8px] text-ink sm:text-[46px] lg:text-[clamp(44px,4.2vw,66px)] lg:tracking-[-2px]"
					/>
				</div>

				{/* Tier 2: Desktop 3-Column Split / Mobile Stacked Layout */}
				<div className="pointer-events-none relative z-10 mx-auto my-6 grid w-full max-w-[1320px] grid-cols-1 items-center gap-6 lg:my-4 lg:grid-cols-12 lg:gap-8">
					<div className="pointer-events-auto hidden flex-col items-start text-left lg:col-span-3 lg:flex">
						<TrendingUp className="mb-3 size-5 text-brand-teal" aria-hidden="true" />
						<p
							data-hero-ink=""
							className="text-[48px] font-normal leading-[1.05] tracking-[-2px] text-ink xl:text-[58px]"
						>
							{hero.highlightBadge.value}
						</p>
						<p data-hero-ink="" className="mt-2 text-base font-normal text-ink">
							{hero.highlightBadge.label}
						</p>
						<p data-hero-muted="" className="mt-0.5 text-sm text-ink-muted">
							{hero.highlightBadge.caption}
						</p>
					</div>

					<div className="order-3 lg:order-none lg:col-span-6">
						<div
							ref={placeholderRef}
							data-cursor-label="Explore ↗"
							className={cn(
								"relative mx-auto aspect-[16/10] w-full max-w-[580px] overflow-hidden rounded-[20px] shadow-[0_20px_50px_rgba(0,40,112,0.18)] lg:aspect-[16/9]",
								effectiveCalmMode
									? "pointer-events-auto"
									: "pointer-events-auto lg:pointer-events-none",
							)}
						>
							<div className={cn("size-full", !effectiveCalmMode && "lg:hidden")}>
								<HeroMediaSurface media={hero.media} />
							</div>
						</div>
					</div>

					<div className="pointer-events-auto order-2 flex flex-col items-center text-center lg:order-none lg:col-span-3 lg:items-start lg:text-left">
						<p
							data-hero-muted=""
							className="max-w-[290px] text-[15px] leading-relaxed text-ink-muted sm:text-base lg:max-w-[240px]"
						>
							{hero.subcopy}
						</p>
						<PillButton
							href={hero.primaryCta.href}
							variant="primary"
							size="lg"
							showArrow
							cursorLabel="Join ↗"
							className="mt-6 h-[52px] w-full lg:mt-5 lg:w-auto lg:min-w-[200px]"
						>
							{hero.primaryCta.label}
						</PillButton>
					</div>
				</div>

				{/* Tier 3: Bottom Trust Strip */}
				<div className="relative z-10 flex flex-col items-center gap-3 pt-2 text-xs lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-5 lg:gap-y-2.5">
					<span data-hero-muted="" className="text-sm font-normal text-ink-muted lg:text-xs">
						{hero.trustBarLabel}
					</span>
					<div className="grid w-full max-w-sm grid-cols-2 gap-x-4 gap-y-3 lg:flex lg:w-auto lg:max-w-none lg:flex-wrap lg:items-center lg:justify-center lg:gap-x-5 lg:gap-y-2.5">
						{hero.trustPartners.map((partner, index) => {
							const Icon = PARTNER_ICONS[index % PARTNER_ICONS.length];
							const hasLogo = Boolean(
								partner.logoUrl &&
									(partner.logoUrl.startsWith("/") || partner.logoUrl.startsWith("http")),
							);

							return (
								<span
									key={partner.name}
									data-hero-ink=""
									className="inline-flex items-center gap-2 font-medium text-ink"
								>
									{hasLogo && partner.logoUrl ? (
										<span className="inline-flex shrink-0 items-center rounded-md bg-white/95 px-2 py-0.5 shadow-2xs">
											<Image
												src={partner.logoUrl}
												alt={partner.name}
												width={96}
												height={28}
												unoptimized={partner.logoUrl.startsWith("http")}
												className="h-6 w-auto max-w-[96px] object-contain"
											/>
										</span>
									) : (
										<span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
											<Icon className="size-3" aria-hidden="true" />
										</span>
									)}
									<span className="leading-tight">{partner.name}</span>
								</span>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}

function HeroMediaSurface({ media }: { media: HeroExpandingContent["media"] }) {
	const hasRemoteUrl = isRenderableMediaUrl(media.url);
	const resolvedKind = isVideoMediaUrl(media.url, media.kind) ? "video" : "image";

	if (hasRemoteUrl) {
		return (
			<SmartMedia
				src={media.url}
				alt={media.alt}
				kind={resolvedKind}
				videoMode="ambient"
				fill
				preload
				loading="eager"
				sizes="(max-width: 1024px) 100vw, 60vw"
				className="object-cover"
			/>
		);
	}

	return (
		<div className="relative size-full bg-gradient-to-br from-[#4e2d5c] via-[#77498a] to-[#13a5b8]">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-10 right-8 size-48 rounded-full bg-brand-gold/30 blur-3xl"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute bottom-0 left-6 size-56 rounded-full bg-brand-magenta/30 blur-3xl"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.2),transparent_58%)]"
			/>
		</div>
	);
}
