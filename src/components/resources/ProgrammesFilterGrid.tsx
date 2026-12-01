"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Image as ImageIcon, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SmartMedia } from "@/components/design-system";
import { isRenderableMediaUrl } from "@/lib/media-url";
import type { ResolvedProgrammeItem } from "@/lib/queries/resources";
import { cn } from "@/lib/utils";
import { LoadMoreBar } from "./LoadMoreBar";

const PAGE_SIZE = 6;

/**
 * Roveia-matched `/programmes` showcase powered by TanStack Query,
 * pairing each programme with a dedicated `16:10` cover image frame
 * alongside schedule, venue and live seat counts.
 */
export function ProgrammesFilterGrid({
	initialProgrammes,
}: {
	initialProgrammes: ResolvedProgrammeItem[];
}) {
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
	const { data } = useQuery({
		queryKey: ["public-programmes"],
		queryFn: async () => {
			const res = await fetch("/api/public/programmes");
			if (!res.ok) {
				throw new Error("Failed to load programmes");
			}
			const json = (await res.json()) as { programmes: ResolvedProgrammeItem[] };
			return json.programmes;
		},
		initialData: initialProgrammes,
		staleTime: 30_000,
	});

	const programmes = data ?? initialProgrammes;
	const visibleProgrammes = programmes.slice(0, visibleCount);

	return (
		<section className="w-full bg-smoke px-4 pb-16 sm:pb-24">
			<div className="mx-auto max-w-[1200px] space-y-6">
				{visibleProgrammes.map((programme, index) => {
					const isFull = programme.remainingSpots !== null && programme.remainingSpots <= 0;
					const hasImage = isRenderableMediaUrl(programme.coverImageUrl);

					return (
						<Link
							key={programme.id}
							href={`/programmes/${programme.slug}`}
							data-cursor-label="Open ↗"
							className="group block overflow-hidden rounded-[24px] border border-black/10 bg-white p-7 shadow-[0_2px_5px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 hover:border-brand-sky/40 sm:p-10"
						>
							<div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
								<div className="space-y-4 lg:col-span-6">
									<div className="flex flex-wrap items-center gap-2">
										<span className="inline-block rounded-[4px] bg-brand-sky/14 px-2.5 py-1 text-xs font-medium text-brand-navy">
											{programme.eyebrow}
										</span>
										<span className="inline-block rounded-[4px] bg-smoke px-2.5 py-1 text-xs font-medium text-ink">
											{programme.ageRange}
										</span>
										{programme.capacity !== null ? (
											<span
												className={cn(
													"inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
													isFull
														? "bg-brand-gold/25 text-brand-navy"
														: "bg-brand-teal/12 text-brand-teal-dark",
												)}
											>
												<Users className="size-3" aria-hidden="true" />
												<span>
													{isFull
														? programme.waitlistEnabled
															? "Waitlist open"
															: "Full"
														: `${programme.remainingSpots} spaces open`}
												</span>
											</span>
										) : null}
									</div>

									<h2 className="text-3xl leading-[1.16] font-normal tracking-[-0.5px] text-ink transition-colors duration-200 group-hover:text-brand-teal sm:text-4xl">
										{programme.title}
									</h2>

									<p className="text-sm font-medium text-brand-navy sm:text-base">
										{programme.tagline}
									</p>

									<p className="text-sm leading-relaxed text-ink/60 sm:text-base">
										{programme.summary}
									</p>

									<div className="space-y-2.5 rounded-[16px] bg-smoke p-5 text-xs sm:text-sm">
										<p className="flex items-start gap-2.5 font-medium text-ink">
											<CalendarDays
												className="mt-0.5 size-4 shrink-0 text-brand-teal"
												aria-hidden="true"
											/>
											<span>{programme.scheduleText}</span>
										</p>
										<p className="flex items-start gap-2.5 text-ink-muted">
											<MapPin
												className="mt-0.5 size-4 shrink-0 text-brand-teal"
												aria-hidden="true"
											/>
											<span>{programme.venueText}</span>
										</p>
									</div>

									<div className="pt-2">
										<span className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-5 py-2.5 text-sm font-medium text-white transition-colors group-hover:bg-brand-teal-dark">
											<span>Explore &amp; Register</span>
											<ArrowRight className="size-4" aria-hidden="true" />
										</span>
									</div>
								</div>

								<div className="space-y-4 lg:col-span-6">
									<div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]">
										{hasImage && programme.coverImageUrl ? (
											<SmartMedia
												src={programme.coverImageUrl}
												alt={programme.coverImageAlt ?? programme.title}
												videoMode="card"
												fill
												preload={index === 0}
												loading={index < 2 ? "eager" : undefined}
												sizes="(max-width: 1024px) 100vw, 560px"
												className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
											/>
										) : (
											<div className="flex size-full flex-col items-center justify-center gap-2 px-6 text-center text-brand-navy/65">
												<span className="flex size-12 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
													<ImageIcon className="size-6" aria-hidden="true" />
												</span>
												<span className="text-xs font-medium">{programme.title}</span>
											</div>
										)}
									</div>

									{programme.highlightsJson.length > 0 ? (
										<div className="grid grid-cols-2 gap-2.5">
											{programme.highlightsJson.slice(0, 4).map((hl) => (
												<div key={hl.label} className="rounded-[14px] bg-smoke p-3.5">
													<p className="text-[11px] font-semibold text-brand-teal uppercase">
														{hl.label}
													</p>
													<p className="mt-0.5 text-xs font-medium text-ink">{hl.value}</p>
												</div>
											))}
										</div>
									) : null}
								</div>
							</div>
						</Link>
					);
				})}
				<LoadMoreBar
					visibleCount={visibleProgrammes.length}
					totalCount={programmes.length}
					itemLabel="programmes"
					onLoadMore={() => setVisibleCount((c) => c + PAGE_SIZE)}
				/>
			</div>
		</section>
	);
}
