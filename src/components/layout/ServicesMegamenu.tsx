import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PillButton, resolveLucideIcon } from "@/components/design-system";
import type { MegamenuHeaderConfig } from "@/db/schema/cms";

export interface MegamenuServiceItem {
	id: string;
	slug: string;
	title: string;
	shortDescription: string;
	iconName: string | null;
}

export interface ServicesMegamenuProps {
	id: string;
	header?: MegamenuHeaderConfig | null;
	services: MegamenuServiceItem[];
	onClose: () => void;
}

/**
 * Roveia-style full-width desktop Services megamenu (`calc(100vw - 32px)`, max `1376px`),
 * rendering all published Services cleanly in neutral-to-ice hover cards.
 */
export function ServicesMegamenu({ id, header, services, onClose }: ServicesMegamenuProps) {
	return (
		<section
			id={id}
			aria-label="Services menu"
			className="w-full rounded-[24px] border border-ink/8 bg-white p-6 shadow-[0_12px_36px_rgba(0,0,0,0.12)] lg:p-8"
		>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-5 lg:col-span-3 lg:border-r lg:border-b-0 lg:pr-6 lg:pb-0">
					<div>
						<p className="text-xs font-semibold tracking-wider text-brand-teal uppercase">
							{header?.eyebrow ?? "Our Services"}
						</p>
						<p className="mt-2 text-sm leading-relaxed text-ink-muted">
							{header?.subtitle ??
								"Inclusive, strengths-based non-clinical support for children, young people and families."}
						</p>
					</div>

					<div>
						<PillButton
							href={header?.ctaHref ?? "/services"}
							variant="navy"
							size="sm"
							showArrow
							className="w-fit"
						>
							{header?.ctaLabel ?? "See All Services"}
						</PillButton>
					</div>
				</div>

				<div className="grid grid-cols-2 gap-3 xl:grid-cols-4 lg:col-span-9">
					{services.map((service) => {
						const Icon = resolveLucideIcon(service.iconName);
						return (
							<Link
								key={service.id}
								href={`/services/${service.slug}`}
								onClick={onClose}
								data-cursor-label="Explore ↗"
								className="group flex flex-col justify-between rounded-[16px] bg-card-neutral p-4 transition-colors duration-200 hover:bg-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
							>
								<div>
									<div className="mb-3 flex items-center justify-between gap-2">
										<span className="flex size-8 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
											<Icon className="size-4" aria-hidden="true" />
										</span>
										<ArrowUpRight
											className="size-4 text-ink-subtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-teal"
											aria-hidden="true"
										/>
									</div>
									<h3 className="text-sm font-semibold text-brand-navy">{service.title}</h3>
									<p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
										{service.shortDescription}
									</p>
								</div>
							</Link>
						);
					})}
				</div>
			</div>
		</section>
	);
}
