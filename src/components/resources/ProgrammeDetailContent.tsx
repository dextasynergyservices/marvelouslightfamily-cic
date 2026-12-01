import {
	ArrowUpRight,
	Calendar,
	CalendarDays,
	ChevronRight,
	Image as ImageIcon,
	MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AccentHeadline } from "@/components/design-system";
import type { ResolvedEventItem, ResolvedProgrammeItem } from "@/lib/queries/resources";
import { sanitizeRichHtmlCached } from "@/lib/sanitize";
import { SensoryAccessCard } from "./SensoryAccessCard";

const EVENT_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "Europe/London",
});

/** Left `68%` column of `/programmes/[slug]` with cover frame, highlights grid, sanitized prose, sensory guide, and linked events. */
export async function ProgrammeDetailContent({
	programme,
	linkedEvents,
}: {
	programme: ResolvedProgrammeItem;
	linkedEvents: ResolvedEventItem[];
}) {
	const safeHtml = await sanitizeRichHtmlCached(programme.sanitizedHtml);
	const hasImage =
		Boolean(programme.coverImageUrl) &&
		(programme.coverImageUrl?.startsWith("https://") || programme.coverImageUrl?.startsWith("/"));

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
					<Link href="/programmes" className="hover:text-brand-navy">
						Programmes
					</Link>
					<ChevronRight className="size-3.5" aria-hidden="true" />
					<span className="truncate font-medium text-ink">{programme.title}</span>
				</nav>

				<div className="mt-5 flex flex-wrap gap-2">
					<span className="rounded-[4px] bg-brand-sky/14 px-2.5 py-1 text-xs font-medium text-brand-navy">
						{programme.eyebrow}
					</span>
					<span className="rounded-[4px] bg-smoke px-2.5 py-1 text-xs font-medium text-ink">
						{programme.ageRange}
					</span>
				</div>

				<AccentHeadline
					as="h1"
					size="h2"
					text={programme.title}
					accentTone="teal"
					className="mt-4 text-[34px] leading-[1.12] font-normal tracking-[-0.025em] text-ink sm:text-[50px]"
				/>

				<p className="mt-2 text-lg font-medium text-brand-navy">{programme.tagline}</p>
				<p className="mt-4 text-base leading-relaxed text-ink/65 sm:text-lg">{programme.summary}</p>
			</div>

			<div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]">
				{hasImage && programme.coverImageUrl ? (
					<Image
						src={programme.coverImageUrl}
						alt={programme.coverImageAlt ?? programme.title}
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
						<span className="text-xs font-medium">{programme.title}</span>
					</div>
				)}
			</div>

			<div className="grid grid-cols-1 gap-4 rounded-[24px] bg-smoke p-6 sm:grid-cols-2">
				<div className="flex items-start gap-3">
					<CalendarDays className="mt-0.5 size-5 shrink-0 text-brand-teal" aria-hidden="true" />
					<div>
						<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">
							Schedule
						</p>
						<p className="mt-1 text-sm font-medium text-ink">{programme.scheduleText}</p>
					</div>
				</div>

				<div className="flex items-start gap-3">
					<MapPin className="mt-0.5 size-5 shrink-0 text-brand-teal" aria-hidden="true" />
					<div>
						<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">Venue</p>
						<p className="mt-1 text-sm text-ink-muted">{programme.venueText}</p>
					</div>
				</div>

				{programme.highlightsJson.length > 0 ? (
					<div className="grid grid-cols-1 gap-3 border-t border-ink/8 pt-4 sm:col-span-2 sm:grid-cols-2">
						{programme.highlightsJson.map((hl) => (
							<div key={hl.label} className="rounded-[16px] bg-white p-4 shadow-2xs">
								<p className="text-xs font-semibold text-brand-teal uppercase">{hl.label}</p>
								<p className="mt-1 text-sm font-medium text-ink">{hl.value}</p>
							</div>
						))}
					</div>
				) : null}
			</div>

			<div
				className="space-y-4 text-base leading-relaxed text-ink-muted [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-brand-navy [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:space-y-2"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: Output strictly sanitized with DOMPurify allowlist
				dangerouslySetInnerHTML={{ __html: safeHtml }}
			/>

			<SensoryAccessCard notes={programme.sensoryAccessNotes} />

			{linkedEvents.length > 0 ? (
				<div className="space-y-4 pt-2">
					<div>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Upcoming Sessions
						</p>
						<h2 className="mt-1 text-2xl font-light text-ink">Events connected to this Hub</h2>
					</div>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{linkedEvents.map((evt) => (
							<Link
								key={evt.id}
								href={`/events/${evt.slug}`}
								className="group flex flex-col justify-between rounded-[20px] bg-smoke p-5 transition-colors hover:bg-card-hover"
							>
								<div>
									<div className="flex items-center justify-between text-xs font-medium text-brand-teal">
										<span className="inline-flex items-center gap-1.5">
											<Calendar className="size-3.5" aria-hidden="true" />
											<span>{EVENT_DATE_FORMATTER.format(new Date(evt.startAt))}</span>
										</span>
										<ArrowUpRight className="size-4" aria-hidden="true" />
									</div>
									<h3 className="mt-2 text-lg font-medium text-brand-navy">{evt.title}</h3>
									<p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
										{evt.summary}
									</p>
								</div>
							</Link>
						))}
					</div>
				</div>
			) : null}
		</div>
	);
}
