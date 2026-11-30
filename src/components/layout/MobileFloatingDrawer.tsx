"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { MegamenuResourceCard, NavItem } from "@/db/schema/cms";
import { cn } from "@/lib/utils";
import type { MegamenuServiceItem } from "./ServicesMegamenu";

export interface MobileFloatingDrawerProps {
	open: boolean;
	navItems: NavItem[];
	services: MegamenuServiceItem[];
	resourceCards: MegamenuResourceCard[];
	onClose: () => void;
}

/**
 * Detached floating white `24px`-rounded mobile drawer positioned directly beneath the pill header,
 * displaying Services and Resources via smooth CSS-grid accordions with zero extra button clutter.
 */
export function MobileFloatingDrawer({
	open,
	navItems,
	services,
	resourceCards,
	onClose,
}: MobileFloatingDrawerProps) {
	const [openAccordion, setOpenAccordion] = useState<"services" | "resources" | null>(null);

	if (!open) {
		return null;
	}

	return (
		<div
			id="mobile-floating-drawer"
			role="dialog"
			aria-modal="false"
			aria-label="Mobile navigation menu"
			className="fixed inset-x-5 top-[72px] z-50 max-h-[calc(100dvh-88px)] overflow-y-auto rounded-[24px] border border-ink/8 bg-white p-4 shadow-[0_12px_36px_rgba(0,0,0,0.12)] sm:inset-x-6 lg:hidden"
		>
			<nav aria-label="Mobile navigation links" className="space-y-1.5">
				{navItems.map((item) => {
					if (item.kind === "services_megamenu") {
						const expanded = openAccordion === "services";
						return (
							<div key={item.id} className="rounded-[16px] bg-smoke/70 px-4 py-2">
								<button
									type="button"
									aria-expanded={expanded}
									aria-controls="mobile-services-accordion"
									onClick={() => setOpenAccordion(expanded ? null : "services")}
									className="flex w-full items-center justify-between py-1.5 text-left text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
								>
									<span>{item.label}</span>
									<ChevronDown
										className={cn(
											"size-4 transition-transform duration-200",
											expanded && "rotate-180",
										)}
										aria-hidden="true"
									/>
								</button>
								<div
									id="mobile-services-accordion"
									className={cn(
										"grid transition-all duration-200",
										expanded ? "grid-rows-[1fr] pt-2 pb-1" : "grid-rows-[0fr]",
									)}
								>
									<div className="overflow-hidden">
										<ul className="space-y-1.5 border-t border-ink/10 pt-2">
											{services.map((service) => (
												<li key={service.id}>
													<Link
														href={`/services/${service.slug}`}
														onClick={onClose}
														className="block rounded-[10px] px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-card-hover hover:text-brand-navy"
													>
														{service.title}
													</Link>
												</li>
											))}
											<li>
												<Link
													href="/services"
													onClick={onClose}
													className="block rounded-[10px] px-2.5 py-1.5 text-xs font-semibold text-brand-teal hover:bg-card-hover"
												>
													See All Services &rarr;
												</Link>
											</li>
										</ul>
									</div>
								</div>
							</div>
						);
					}

					if (item.kind === "resources_megamenu") {
						const expanded = openAccordion === "resources";
						return (
							<div key={item.id} className="rounded-[16px] bg-smoke/70 px-4 py-2">
								<button
									type="button"
									aria-expanded={expanded}
									aria-controls="mobile-resources-accordion"
									onClick={() => setOpenAccordion(expanded ? null : "resources")}
									className="flex w-full items-center justify-between py-1.5 text-left text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
								>
									<span>{item.label}</span>
									<ChevronDown
										className={cn(
											"size-4 transition-transform duration-200",
											expanded && "rotate-180",
										)}
										aria-hidden="true"
									/>
								</button>
								<div
									id="mobile-resources-accordion"
									className={cn(
										"grid transition-all duration-200",
										expanded ? "grid-rows-[1fr] pt-2 pb-1" : "grid-rows-[0fr]",
									)}
								>
									<div className="overflow-hidden">
										<ul className="space-y-1.5 border-t border-ink/10 pt-2">
											{resourceCards.map((card) => (
												<li key={card.id}>
													<Link
														href={card.href}
														onClick={onClose}
														className="block rounded-[10px] px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-card-hover hover:text-brand-navy"
													>
														{card.title}
													</Link>
												</li>
											))}
										</ul>
									</div>
								</div>
							</div>
						);
					}

					return (
						<Link
							key={item.id}
							href={item.href}
							onClick={onClose}
							className="block rounded-[16px] px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-smoke"
						>
							{item.label}
						</Link>
					);
				})}
			</nav>
		</div>
	);
}
