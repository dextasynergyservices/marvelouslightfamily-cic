import {
	Calendar,
	ChevronRight,
	Clock,
	ExternalLink,
	Image as ImageIcon,
	MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AccentHeadline } from "@/components/design-system";
import type { ResolvedEventItem } from "@/lib/queries/resources";
import { sanitizeRichHtmlCached } from "@/lib/sanitize";
import { SensoryAccessCard } from "./SensoryAccessCard";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Europe/London",
});

const TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Europe/London",
});

/** Left `68%` column of `/events/[slug]` featuring breadcrumbs, cover frame, metadata, sanitized HTML, and sensory access notes. */
export async function EventDetailContent({ event }: { event: ResolvedEventItem }) {
	const safeHtml = await sanitizeRichHtmlCached(event.sanitizedHtml);
	const hasImage =
		Boolean(event.coverImageUrl) &&
		(event.coverImageUrl?.startsWith("https://") || event.coverImageUrl?.startsWith("/"));
	const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
		`${event.venueName}, ${event.venueAddress}`,
	)}`;

	return (
		<div className="space-y-8">
			<div>
				<nav
					aria-label="Breadcrumb"
					className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55 sm:text-sm"
				>
					<Link href="/" className="hover:text-brand-navy">
						Home
					</Link>
					<ChevronRight className="size-3.5" aria-hidden="true" />
					<Link href="/events" className="hover:text-brand-navy">
						Events
					</Link>
					<ChevronRight className="size-3.5" aria-hidden="true" />
					<span className="truncate font-medium text-ink">{event.title}</span>
				</nav>

				<div className="mt-5 flex flex-wrap gap-2">
					<span className="rounded-[4px] bg-brand-sky/14 px-2.5 py-1 text-xs font-medium text-brand-navy">
						No Formal Diagnosis Required
					</span>
					<span className="rounded-[4px] bg-smoke px-2.5 py-1 text-xs font-medium text-ink">
						Parent &amp; Child Friendly
					</span>
				</div>

				<AccentHeadline
					as="h1"
					size="h2"
					text={event.title}
					accentTone="teal"
					className="mt-4 text-[32px] leading-[1.12] font-normal tracking-[-0.02em] text-ink sm:text-[46px]"
				/>

				<p className="mt-4 text-base leading-relaxed text-ink/65 sm:text-lg">{event.summary}</p>
			</div>

			<div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]">
				{hasImage && event.coverImageUrl ? (
					<Image
						src={event.coverImageUrl}
						alt={event.coverImageAlt ?? event.title}
						fill
						preload
						loading="eager"
						sizes="(max-width: 1024px) 100vw, 820px"
						className="object-cover"
					/>
				) : (
					<div className="flex size-full flex-col items-center justify-center gap-2 px-6 text-center text-brand-navy/65">
						<span className="flex size-14 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
							<ImageIcon className="size-6" aria-hidden="true" />
						</span>
						<span className="text-xs font-medium">{event.title}</span>
					</div>
				)}
			</div>

			<div className="grid grid-cols-1 gap-4 rounded-[24px] bg-smoke p-6 sm:grid-cols-2">
				<div className="flex items-start gap-3">
					<Calendar className="mt-0.5 size-5 shrink-0 text-brand-teal" aria-hidden="true" />
					<div>
						<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">Date</p>
						<p className="mt-1 text-sm font-medium text-ink">
							{DATE_FORMATTER.format(new Date(event.startAt))}
						</p>
					</div>
				</div>

				<div className="flex items-start gap-3">
					<Clock className="mt-0.5 size-5 shrink-0 text-brand-teal" aria-hidden="true" />
					<div>
						<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">Time</p>
						<p className="mt-1 text-sm font-medium text-ink">
							{TIME_FORMATTER.format(new Date(event.startAt))} &ndash;{" "}
							{TIME_FORMATTER.format(new Date(event.endAt))}
						</p>
					</div>
				</div>

				<div className="flex items-start gap-3 sm:col-span-2">
					<MapPin className="mt-0.5 size-5 shrink-0 text-brand-teal" aria-hidden="true" />
					<div className="flex flex-1 flex-wrap items-center justify-between gap-2">
						<div>
							<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">
								Venue
							</p>
							<p className="mt-1 text-sm font-medium text-ink">{event.venueName}</p>
							<p className="text-xs text-ink-muted">{event.venueAddress}</p>
						</div>
						<a
							href={mapsUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-brand-navy shadow-2xs hover:bg-card-hover"
						>
							<span>Directions</span>
							<ExternalLink className="size-3" aria-hidden="true" />
						</a>
					</div>
				</div>
			</div>

			<div
				className="space-y-4 text-base leading-relaxed text-ink-muted [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-brand-navy [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:space-y-2"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: Output strictly sanitized with DOMPurify allowlist
				dangerouslySetInnerHTML={{ __html: safeHtml }}
			/>

			<SensoryAccessCard notes={event.sensoryAccessNotes} />
		</div>
	);
}
