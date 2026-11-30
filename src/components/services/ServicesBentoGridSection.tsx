import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AboutReveal } from "@/components/about/AboutReveal";
import {
	AccentHeadline,
	FramedSection,
	resolveLucideIcon,
	ServiceTagPill,
} from "@/components/design-system";
import type { ResolvedServiceItem } from "@/lib/queries/page-data";

/** 3-column crisp white Bento grid inside `#F2F2F2` smoke canvas showcasing all published services. */
export function ServicesBentoGridSection({ services }: { services: ResolvedServiceItem[] }) {
	return (
		<FramedSection surface="smoke">
			<AboutReveal>
				<div className="mx-auto max-w-[1280px] space-y-10">
					<div data-reveal className="max-w-3xl">
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Explore Our Provision
						</p>
						<AccentHeadline
							as="h2"
							size="h2"
							text="Seven Inclusive Services"
							accentPhrase="Inclusive Services"
							accentTone="teal"
							className="mt-2 font-light text-ink"
						/>
						<p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
							Each service meets children, young people and parents where they are—building calm
							confidence, life skills and genuine belonging across Birmingham.
						</p>
					</div>

					<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
						{services.map((service, index) => {
							const Icon = resolveLucideIcon(service.iconName);
							const indexLabel = String(index + 1).padStart(2, "0");
							return (
								<Link
									key={service.id}
									href={`/services/${service.slug}`}
									data-reveal
									data-cursor-label="Explore ↗"
									className="group flex flex-col justify-between rounded-[24px] bg-white p-7 shadow-2xs transition-colors duration-200 hover:bg-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky sm:p-8"
								>
									<div>
										<div className="mb-6 flex items-start justify-between gap-3">
											<div className="flex items-center gap-3">
												<span className="flex size-12 items-center justify-center rounded-full bg-smoke text-brand-teal transition-colors group-hover:bg-white">
													<Icon className="size-6" aria-hidden="true" />
												</span>
												<span className="text-xs font-semibold tracking-widest text-ink/40">
													{indexLabel}
												</span>
											</div>
											<ArrowUpRight
												className="size-5 text-ink/35 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-teal"
												aria-hidden="true"
											/>
										</div>

										<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">
											{service.eyebrow}
										</p>
										<h3 className="mt-2 text-2xl font-light tracking-[-0.4px] text-brand-navy">
											{service.title}
										</h3>
										<p className="mt-3 text-sm leading-relaxed text-ink-muted">
											{service.shortDescription}
										</p>
									</div>

									<div className="mt-6 space-y-4 border-t border-ink/8 pt-4">
										<div className="flex flex-wrap gap-1.5">
											{service.activityPillsJson.slice(0, 3).map((pill) => (
												<ServiceTagPill key={pill} label={pill} tone="ice" />
											))}
										</div>
										<p className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-teal transition-transform duration-200 group-hover:translate-x-1">
											<span>Explore service</span>
											<span aria-hidden="true">&rarr;</span>
										</p>
									</div>
								</Link>
							);
						})}
					</div>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
