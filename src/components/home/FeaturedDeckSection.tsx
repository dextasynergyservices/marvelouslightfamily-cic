"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { z } from "zod";
import { SmartMedia } from "@/components/design-system";
import { useCalmMode } from "@/components/providers/CalmModeProvider";
import { isRenderableMediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import type { featuredDeckSchema } from "@/lib/validators/sections";

export type FeaturedDeckContent = z.infer<typeof featuredDeckSchema>;

const DECK_ARTWORKS = [
	"bg-gradient-to-br from-[#4e2d5c] via-[#77498a] to-[#13a5b8]",
	"bg-gradient-to-br from-[#131b23] via-[#0e8291] to-[#13a5b8]",
	"bg-gradient-to-br from-[#2a1934] via-[#77498a] to-[#e65376]",
] as const;

/**
 * Roveia Section 4 (Full-Bleed Sticky Deck — `steps/38/media_0.png`):
 * Each card sticks flush at `top-0 h-screen p-4` (`16px` white frame margin),
 * displaying a full-bleed background photograph/artwork, bottom-to-top dark scrim,
 * and clean bottom-left overlaid white title + description.
 */
export function FeaturedDeckSection({ data }: { data: FeaturedDeckContent }) {
	const { effectiveCalmMode } = useCalmMode();

	return (
		<section aria-label={data.eyebrow} className="bg-white">
			<div className="px-4 pt-12 pb-3 sm:px-8 lg:px-14">
				<p className="mx-auto max-w-[1320px] text-xs font-semibold tracking-widest text-brand-teal uppercase">
					{data.eyebrow}
				</p>
			</div>

			<div>
				{data.cards.map((card, index) => {
					const hasRemoteImage = isRenderableMediaUrl(card.imageUrl);
					return (
						<div
							key={`${card.title}-${card.href}`}
							className={cn(
								effectiveCalmMode
									? "px-2 py-2 sm:px-4 sm:py-3"
									: "sticky top-0 h-[100svh] p-2 sm:p-4",
							)}
						>
							<Link
								href={card.href}
								data-cursor-label="Explore ↗"
								className={cn(
									"group relative block w-full overflow-hidden rounded-[24px] shadow-[0_24px_60px_rgba(0,0,0,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky",
									effectiveCalmMode ? "h-[480px] sm:h-[560px]" : "h-full",
								)}
							>
								{hasRemoteImage && card.imageUrl ? (
									<SmartMedia
										src={card.imageUrl}
										alt={card.title}
										videoMode="card"
										fill
										sizes="100vw"
										className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
									/>
								) : (
									<DeckAmbientBackdrop
										index={index}
										className="transition-transform duration-700 group-hover:scale-[1.03]"
									/>
								)}

								{/* Roveia bottom-weighted dark scrim leaving upper 60% unobstructed */}
								<div
									aria-hidden="true"
									className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/78 via-black/28 to-transparent"
								/>

								{/* Bottom-left overlaid typography + clean action cue */}
								<div className="relative z-10 flex h-full flex-col justify-end p-7 sm:p-12 lg:p-16">
									<div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
										<div className="max-w-[560px]">
											<p className="mb-2 text-xs font-semibold tracking-wider text-brand-gold uppercase">
												{card.eyebrow}
											</p>
											<h2 className="text-3xl font-light leading-[1.16] tracking-[-0.6px] text-white sm:text-[40px] lg:text-[46px]">
												{card.title}
											</h2>
											<p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
												{card.description}
											</p>
										</div>

										<span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white shadow-md transition-transform duration-200 group-hover:translate-x-0.5 lg:opacity-90 group-hover:lg:opacity-100">
											<span>{card.badgeText ?? "Explore"}</span>
											<ArrowUpRight className="size-4" aria-hidden="true" />
										</span>
									</div>
								</div>
							</Link>
						</div>
					);
				})}
			</div>
		</section>
	);
}

function DeckAmbientBackdrop({ index, className }: { index: number; className?: string }) {
	const gradient = DECK_ARTWORKS[index % DECK_ARTWORKS.length];
	return (
		<div className={cn("absolute inset-0 size-full", gradient, className)}>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-20 right-[12%] size-96 rounded-full bg-brand-sky/30 blur-[90px]"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute top-[20%] left-[8%] size-80 rounded-full bg-brand-gold/20 blur-[90px]"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute right-[25%] bottom-[15%] size-72 rounded-full bg-brand-teal-light/25 blur-[80px]"
			/>
		</div>
	);
}
