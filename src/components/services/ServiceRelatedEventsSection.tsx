import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import Link from "next/link";
import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline } from "@/components/design-system";

export interface RelatedServiceEventItem {
	id: string;
	slug: string;
	title: string;
	summary: string;
	venueName: string;
	startAt: Date;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "Europe/London",
});

/** Displays upcoming published events connected to the viewed Service. */
export function ServiceRelatedEventsSection({
	serviceTitle,
	events,
}: {
	serviceTitle: string;
	events: RelatedServiceEventItem[];
}) {
	if (events.length === 0) {
		return null;
	}

	return (
		<section className="bg-white px-4 py-14 sm:px-8 sm:py-20 lg:px-14">
			<AboutReveal>
				<div className="mx-auto max-w-[1280px] space-y-8">
					<div data-reveal>
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Upcoming Sessions
						</p>
						<AccentHeadline
							as="h2"
							size="h3"
							text={`Upcoming events featuring ${serviceTitle}`}
							accentPhrase={serviceTitle}
							accentTone="teal"
							className="mt-2 font-light text-ink"
						/>
					</div>

					<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
						{events.map((event) => (
							<Link
								key={event.id}
								href={`/events/${event.slug}`}
								data-reveal
								data-cursor-label="Register ↗"
								className="group flex flex-col justify-between rounded-[24px] bg-smoke p-7 transition-colors hover:bg-card-hover"
							>
								<div>
									<div className="flex items-center justify-between gap-2 text-xs font-medium text-brand-teal">
										<span className="inline-flex items-center gap-1.5">
											<Calendar className="size-4" aria-hidden="true" />
											<span>{DATE_FORMATTER.format(new Date(event.startAt))}</span>
										</span>
										<ArrowUpRight
											className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
											aria-hidden="true"
										/>
									</div>
									<h3 className="mt-3 text-xl font-light text-brand-navy">{event.title}</h3>
									<p className="mt-2 text-sm leading-relaxed text-ink-muted">{event.summary}</p>
								</div>
								<p className="mt-5 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
									<MapPin className="size-3.5 text-brand-teal" aria-hidden="true" />
									<span>{event.venueName}</span>
								</p>
							</Link>
						))}
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
