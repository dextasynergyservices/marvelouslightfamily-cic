"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Calendar, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SmartMedia } from "@/components/design-system";
import { isRenderableMediaUrl } from "@/lib/media-url";
import type { ResolvedEventItem } from "@/lib/queries/resources";
import { cn } from "@/lib/utils";
import { LoadMoreBar } from "./LoadMoreBar";

const PAGE_SIZE = 6;

const EVENT_TYPE_TABS = [
	{ key: "all", label: "All Events" },
	{ key: "family_session", label: "Family Sessions" },
	{ key: "workshop", label: "Workshops" },
	{ key: "community", label: "Community" },
	{ key: "training", label: "Training" },
] as const;

const EVENT_TYPE_LABELS: Record<string, string> = {
	family_session: "Family Session",
	workshop: "Parent Workshop",
	community: "Community Event",
	training: "Training",
};

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	weekday: "short",
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "Europe/London",
});

const TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Europe/London",
});

/**
 * Roveia-matched filterable `/events` catalog with top edge-to-edge cover frames,
 * pill tabs, TanStack Query syncing, live seat indicators, and `24px`-rounded cards.
 */
export function EventsFilterGrid({ initialEvents }: { initialEvents: ResolvedEventItem[] }) {
	const [selectedType, setSelectedType] = useState<string>("all");
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

	const handleSelectType = (typeKey: string) => {
		setSelectedType(typeKey);
		setVisibleCount(PAGE_SIZE);
	};

	const { data, isFetching } = useQuery({
		queryKey: ["public-events", selectedType],
		queryFn: async () => {
			const query = selectedType === "all" ? "" : `?type=${encodeURIComponent(selectedType)}`;
			const res = await fetch(`/api/public/events${query}`);
			if (!res.ok) {
				throw new Error("Failed to load events");
			}
			const json = (await res.json()) as { events: ResolvedEventItem[] };
			return json.events.map((evt) => ({
				...evt,
				startAt: new Date(evt.startAt),
				endAt: new Date(evt.endAt),
			}));
		},
		initialData: selectedType === "all" ? initialEvents : undefined,
		staleTime: 30_000,
	});

	const events = data ?? [];
	const visibleEvents = events.slice(0, visibleCount);

	return (
		<section className="w-full bg-smoke px-4 pb-16 sm:pb-24">
			<div className="mx-auto max-w-[1200px] space-y-8">
				<div
					role="tablist"
					aria-label="Filter upcoming events by category"
					className="flex gap-2.5 overflow-x-auto pb-2 md:overflow-visible md:pb-0"
				>
					{EVENT_TYPE_TABS.map((tab) => (
						<button
							key={tab.key}
							type="button"
							role="tab"
							aria-selected={selectedType === tab.key}
							onClick={() => handleSelectType(tab.key)}
							className={cn(
								"h-[50px] shrink-0 rounded-[16px] border bg-white px-5 text-sm font-medium tracking-[-0.02em] transition-colors duration-200 md:flex-1",
								selectedType === tab.key
									? "border-brand-teal text-brand-teal"
									: "border-transparent text-ink hover:border-ink/15",
							)}
						>
							{tab.label}
						</button>
					))}
				</div>

				{events.length === 0 ? (
					<div className="rounded-[24px] bg-white p-12 text-center text-ink-muted">
						{isFetching ? "Loading events..." : "No upcoming events in this category right now."}
					</div>
				) : (
					<>
						<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
							{visibleEvents.map((event, index) => {
								const startDate = new Date(event.startAt);
								const endDate = new Date(event.endAt);
								const isFull = event.remainingSpots !== null && event.remainingSpots <= 0;
								const hasImage = isRenderableMediaUrl(event.coverImageUrl);

								return (
									<Link
										key={event.id}
										href={`/events/${event.slug}`}
										data-cursor-label="Register ↗"
										className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-black/10 bg-white shadow-[0_2px_5px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 hover:border-brand-sky/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
									>
										<div>
											<div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]">
												{hasImage && event.coverImageUrl ? (
													<SmartMedia
														src={event.coverImageUrl}
														alt={event.coverImageAlt ?? event.title}
														videoMode="card"
														fill
														preload={index === 0}
														loading={index < 3 ? "eager" : undefined}
														sizes="(max-width: 768px) 100vw, 400px"
														className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
													/>
												) : (
													<div className="flex size-full items-center justify-center">
														<span className="flex size-14 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
															<Calendar className="size-6" aria-hidden="true" />
														</span>
													</div>
												)}
												<div
													aria-hidden="true"
													className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent"
												/>
											</div>

											<div className="px-6 pt-3">
												<div className="flex flex-wrap items-center justify-between gap-2">
													<span className="inline-block rounded-[4px] bg-brand-sky/14 px-2 py-1 text-xs font-medium text-brand-navy">
														{EVENT_TYPE_LABELS[event.eventType] ?? "Event"}
													</span>

													{event.capacity !== null ? (
														<span
															className={cn(
																"inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
																isFull
																	? "bg-brand-gold/25 text-brand-navy"
																	: "bg-brand-teal/12 text-brand-teal-dark",
															)}
														>
															<Users className="size-3" aria-hidden="true" />
															<span>
																{isFull
																	? event.waitlistEnabled
																		? "Waitlist open"
																		: "Full"
																	: `${event.remainingSpots} spots left`}
															</span>
														</span>
													) : null}
												</div>

												<h2 className="mt-3 text-xl leading-[1.3] font-normal tracking-[-0.4px] text-ink transition-colors duration-200 group-hover:text-brand-teal sm:text-2xl">
													{event.title}
												</h2>

												<p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink/55">
													{event.summary}
												</p>
											</div>
										</div>

										<div className="mt-6 space-y-3 border-t border-ink/8 px-6 pt-4 pb-6">
											<div className="space-y-1.5 text-xs text-ink-muted">
												<p className="flex items-center gap-2 font-medium text-brand-navy">
													<Calendar className="size-3.5 text-brand-teal" aria-hidden="true" />
													<span>
														{DATE_FORMATTER.format(startDate)} &bull;{" "}
														{TIME_FORMATTER.format(startDate)}–{TIME_FORMATTER.format(endDate)}
													</span>
												</p>
												<p className="flex items-center gap-2">
													<MapPin className="size-3.5 text-brand-teal" aria-hidden="true" />
													<span>{event.venueName}</span>
												</p>
											</div>

											<div className="flex items-center gap-1.5 pt-1 text-sm font-medium text-ink transition-colors group-hover:text-brand-teal">
												<span>View &amp; Register</span>
												<ArrowRight className="size-4" aria-hidden="true" />
											</div>
										</div>
									</Link>
								);
							})}
						</div>
						<LoadMoreBar
							visibleCount={visibleEvents.length}
							totalCount={events.length}
							itemLabel="events"
							onLoadMore={() => setVisibleCount((c) => c + PAGE_SIZE)}
						/>
					</>
				)}
			</div>
		</section>
	);
}
