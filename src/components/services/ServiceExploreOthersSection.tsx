import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline, FramedSection, resolveLucideIcon } from "@/components/design-system";
import type { ResolvedServiceItem } from "@/lib/queries/page-data";

/** Compact `#F2F2F2` switcher grid displaying the other published services for effortless browsing. */
export function ServiceExploreOthersSection({ services }: { services: ResolvedServiceItem[] }) {
	if (services.length === 0) {
		return null;
	}

	return (
		<FramedSection surface="smoke">
			<AboutReveal>
				<div className="mx-auto max-w-[1280px] space-y-8">
					<div data-reveal className="flex flex-wrap items-end justify-between gap-4">
						<div>
							<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
								More Inclusive Support
							</p>
							<AccentHeadline
								as="h2"
								size="h3"
								text="Explore our other services"
								accentPhrase="other services"
								accentTone="teal"
								className="mt-2 font-light text-ink"
							/>
						</div>
						<Link
							href="/services"
							className="text-sm font-medium text-brand-navy underline-offset-4 hover:underline"
						>
							View all 7 services &rarr;
						</Link>
					</div>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{services.map((service) => {
							const Icon = resolveLucideIcon(service.iconName);
							return (
								<Link
									key={service.id}
									href={`/services/${service.slug}`}
									data-reveal
									className="group flex items-start justify-between gap-4 rounded-[20px] bg-white p-6 shadow-2xs transition-colors hover:bg-card-hover"
								>
									<div className="flex items-start gap-3.5">
										<span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-smoke text-brand-teal group-hover:bg-white">
											<Icon className="size-5" aria-hidden="true" />
										</span>
										<div>
											<p className="text-[11px] font-semibold tracking-wider text-brand-teal uppercase">
												{service.eyebrow}
											</p>
											<h3 className="mt-1 text-base font-medium text-brand-navy">
												{service.title}
											</h3>
										</div>
									</div>
									<ArrowUpRight
										className="size-4 shrink-0 text-ink/35 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-teal"
										aria-hidden="true"
									/>
								</Link>
							);
						})}
					</div>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
