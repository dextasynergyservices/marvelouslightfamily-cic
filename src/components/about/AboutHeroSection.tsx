"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import type { z } from "zod";
import { AccentHeadline, PillButton, SmartMedia } from "@/components/design-system";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { isRenderableMediaUrl, isVideoMediaUrl } from "@/lib/media-url";
import type { aboutHeroSchema } from "@/lib/validators/sections";

export type AboutHeroContent = z.infer<typeof aboutHeroSchema>;

/**
 * Roveia-matched About Hero (`https://www.roveia.com/about-us`):
 * Full-width `16px`-gutter rounded frame transitioning softly from `#F2F2F2`
 * to light sky blue along the lower corners, centered display typography,
 * single primary pill CTA, and a wide 16:9 black-and-white team photograph.
 */
export function AboutHeroSection({ data }: { data: AboutHeroContent }) {
	const sectionRef = useRef<HTMLElement>(null);
	const imageRef = useRef<HTMLDivElement>(null);
	const { effectiveCalmMode } = useCalmMode();

	useGSAP(
		() => {
			if (effectiveCalmMode || !sectionRef.current) {
				return;
			}

			const reveals = sectionRef.current.querySelectorAll<HTMLElement>("[data-hero-reveal]");
			if (reveals.length > 0) {
				gsap.fromTo(
					reveals,
					{ autoAlpha: 0, y: 20 },
					{
						autoAlpha: 1,
						y: 0,
						duration: 0.75,
						stagger: 0.09,
						ease: "power3.out",
						clearProps: "transform,opacity,visibility",
					},
				);
			}

			if (imageRef.current) {
				gsap.fromTo(
					imageRef.current,
					{ autoAlpha: 0, scale: 1.04, y: 18 },
					{
						autoAlpha: 1,
						scale: 1,
						y: 0,
						duration: 0.9,
						delay: 0.18,
						ease: "power3.out",
						clearProps: "transform,opacity,visibility",
					},
				);
			}
		},
		{ scope: sectionRef, dependencies: [effectiveCalmMode], revertOnUpdate: true },
	);

	return (
		<section ref={sectionRef} className="w-full px-3 sm:px-4">
			<div className="w-full overflow-hidden rounded-[24px] bg-[linear-gradient(180deg,#F2F2F2_0%,#F2F2F2_58%,#E2F5F8_100%)] px-5 pt-28 pb-10 sm:rounded-[32px] sm:px-10 sm:pt-36 sm:pb-16">
				<div className="mx-auto max-w-[850px] text-center">
					<div data-hero-reveal>
						<AccentHeadline
							as="h1"
							size="display"
							text={data.headline}
							accentPhrase={data.accentPhrase}
							accentTone="teal"
							className="font-normal text-ink lg:text-[70px] lg:leading-[1.1] lg:tracking-[-2px]"
						/>
					</div>

					<p
						data-hero-reveal
						className="mx-auto mt-5 max-w-[740px] text-[15px] leading-[1.5] font-normal text-ink/65 sm:text-base"
					>
						{data.subtitle}
					</p>

					<div data-hero-reveal className="mt-7 flex justify-center">
						<PillButton href={data.primaryCta.href} variant="primary" size="lg" showArrow>
							{data.primaryCta.label}
						</PillButton>
					</div>
				</div>

				<div
					ref={imageRef}
					className="relative mx-auto mt-10 aspect-[16/10] w-full max-w-[1040px] overflow-hidden rounded-[20px] bg-white/60 shadow-2xs sm:mt-14 sm:aspect-[16/9] sm:rounded-[24px]"
				>
					{isRenderableMediaUrl(data.imageUrl) ? (
						<SmartMedia
							src={data.imageUrl}
							alt={data.imageAlt || data.headline}
							videoMode="ambient"
							fill
							preload
							loading="eager"
							sizes="(max-width: 768px) 100vw, 1040px"
							className={
								isVideoMediaUrl(data.imageUrl)
									? "object-cover object-center"
									: "object-cover object-center grayscale contrast-[1.04]"
							}
						/>
					) : (
						<div className="size-full bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]" />
					)}
				</div>
			</div>
		</section>
	);
}
