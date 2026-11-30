import { ArrowUpRight, Calendar, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import { PillButton, resolveLucideIcon, ServiceTagPill } from "@/components/design-system";
import type { MegamenuHeaderConfig, MegamenuResourceCard } from "@/db/schema/cms";

export interface FeaturedProgrammeSpotlight {
	slug: string;
	title: string;
	subtitle: string;
	scheduleLabel: string;
	ageGroupLabel: string;
	venueName: string;
}

export interface ResourcesMegamenuProps {
	id: string;
	header?: MegamenuHeaderConfig | null;
	cards: MegamenuResourceCard[];
	spotlight?: FeaturedProgrammeSpotlight | null;
	onClose: () => void;
}

/**
 * Roveia-style full-width 4-column desktop Resources megamenu pairing
 * `/blog`, `/events`, and `/programmes` with the Deep Royal Navy & Gold
 * Featured Programme Spotlight card.
 */
export function ResourcesMegamenu({
	id,
	header,
	cards,
	spotlight,
	onClose,
}: ResourcesMegamenuProps) {
	return (
		<section
			id={id}
			aria-label="Resources menu"
			className="w-full rounded-[24px] border border-ink/8 bg-white p-6 shadow-[0_12px_36px_rgba(0,0,0,0.12)] lg:p-8"
		>
			<div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-4">
				<div>
					<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">
						{header?.eyebrow ?? "Resources & Hubs"}
					</p>
					<p className="mt-1 text-sm text-ink-muted">
						{header?.subtitle ??
							"Explore stories, upcoming community workshops, and our weekly family hub."}
					</p>
				</div>
				<PillButton href="/programmes" variant="outline" size="sm" showArrow>
					All Programmes &amp; Events
				</PillButton>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
				{cards.map((card) => {
					const Icon = resolveLucideIcon(card.iconName);
					return (
						<Link
							key={card.id}
							href={card.href}
							onClick={onClose}
							data-cursor-label="Open ↗"
							className="group flex flex-col justify-between rounded-[16px] bg-card-neutral p-5 transition-colors duration-200 hover:bg-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
						>
							<div>
								<div className="mb-4 flex items-center justify-between gap-2">
									<ServiceTagPill label={card.eyebrow} tone="ice" icon={Icon} />
									<ArrowUpRight
										className="size-4 text-ink-subtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-teal"
										aria-hidden="true"
									/>
								</div>
								<h3 className="text-base font-semibold text-brand-navy">{card.title}</h3>
								<p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{card.description}</p>
							</div>
						</Link>
					);
				})}

				<div className="flex flex-col justify-between rounded-[16px] bg-brand-navy p-5 text-white shadow-sm">
					<div>
						<span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold px-3 py-1 text-[11px] font-bold tracking-wide text-brand-navy uppercase">
							<Sparkles className="size-3" aria-hidden="true" />
							<span>Weekly Hub</span>
						</span>
						<h3 className="mt-3 text-base font-semibold text-white">
							{spotlight?.title ?? "Brilliant Minds Family Hub"}
						</h3>
						<p className="mt-1 text-xs leading-relaxed text-brand-ice/85">
							{spotlight?.subtitle ??
								"Warm sensory, creative & social sessions—no formal diagnosis needed."}
						</p>
					</div>

					<div className="mt-4 space-y-2 border-t border-white/15 pt-3 text-xs text-brand-ice">
						<p className="flex items-center gap-2">
							<Calendar className="size-3.5 shrink-0 text-brand-gold" aria-hidden="true" />
							<span>{spotlight?.scheduleLabel ?? "Thursdays & Fridays, 4:00 PM – 6:00 PM"}</span>
						</p>
						<p className="flex items-center gap-2">
							<MapPin className="size-3.5 shrink-0 text-brand-gold" aria-hidden="true" />
							<span>{spotlight?.venueName ?? "Kingstanding B44 0TF"}</span>
						</p>
						<div className="pt-2">
							<Link
								href={
									spotlight?.slug
										? `/programmes/${spotlight.slug}`
										: "/programmes/brilliant-minds-family-hub"
								}
								onClick={onClose}
								className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-gold px-4 py-2 text-xs font-semibold text-brand-navy transition-opacity hover:opacity-90"
							>
								<span>Register Interest</span>
								<ArrowUpRight className="size-3.5" aria-hidden="true" />
							</Link>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
