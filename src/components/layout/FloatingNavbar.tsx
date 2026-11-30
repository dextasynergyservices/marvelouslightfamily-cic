"use client";

import { ChevronDown, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PillButton } from "@/components/design-system";
import type { MegamenuHeaderConfig, MegamenuResourceCard, NavItem } from "@/db/schema/cms";
import { cn } from "@/lib/utils";
import { BrandWordmark } from "./BrandWordmark";
import { MobileFloatingDrawer } from "./MobileFloatingDrawer";
import { type FeaturedProgrammeSpotlight, ResourcesMegamenu } from "./ResourcesMegamenu";
import { type MegamenuServiceItem, ServicesMegamenu } from "./ServicesMegamenu";

export interface FloatingNavbarProps {
	siteName: string;
	logoUrl?: string | null;
	logoAlt?: string;
	headerItems: NavItem[];
	ctaLabel?: string | null;
	ctaHref?: string | null;
	servicesHeader?: MegamenuHeaderConfig | null;
	resourcesHeader?: MegamenuHeaderConfig | null;
	services: MegamenuServiceItem[];
	resourceCards: MegamenuResourceCard[];
	spotlight?: FeaturedProgrammeSpotlight | null;
}

const HOVER_INTENT_MS = 150;

/**
 * Roveia-inspired floating pill header (`48px` mobile → `56px` desktop) with
 * hover-intent & keyboard-accessible full-width desktop megamenus and detached mobile drawer.
 */
export function FloatingNavbar({
	siteName,
	logoUrl,
	logoAlt,
	headerItems,
	ctaLabel,
	ctaHref,
	servicesHeader,
	resourcesHeader,
	services,
	resourceCards,
	spotlight,
}: FloatingNavbarProps) {
	const [activeMenu, setActiveMenu] = useState<"services" | "resources" | null>(null);
	const [mobileOpen, setMobileOpen] = useState(false);

	const wrapperRef = useRef<HTMLDivElement>(null);
	const servicesTriggerRef = useRef<HTMLButtonElement>(null);
	const resourcesTriggerRef = useRef<HTMLButtonElement>(null);
	const mobileTriggerRef = useRef<HTMLButtonElement>(null);
	const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const visibleItems = useMemo(
		() =>
			[...headerItems].filter((item) => item.isVisible).sort((a, b) => a.sortOrder - b.sortOrder),
		[headerItems],
	);

	const clearTimers = useCallback(() => {
		if (openTimerRef.current) {
			clearTimeout(openTimerRef.current);
			openTimerRef.current = null;
		}
		if (closeTimerRef.current) {
			clearTimeout(closeTimerRef.current);
			closeTimerRef.current = null;
		}
	}, []);

	const closeDesktopMenu = useCallback(
		(restoreFocus = false) => {
			clearTimers();
			setActiveMenu((prev) => {
				if (restoreFocus) {
					if (prev === "services") {
						servicesTriggerRef.current?.focus();
					} else if (prev === "resources") {
						resourcesTriggerRef.current?.focus();
					}
				}
				return null;
			});
		},
		[clearTimers],
	);

	const scheduleOpen = useCallback(
		(target: "services" | "resources") => {
			clearTimers();
			openTimerRef.current = setTimeout(() => {
				setActiveMenu(target);
			}, HOVER_INTENT_MS);
		},
		[clearTimers],
	);

	const scheduleClose = useCallback(() => {
		clearTimers();
		closeTimerRef.current = setTimeout(() => {
			setActiveMenu(null);
		}, HOVER_INTENT_MS);
	}, [clearTimers]);

	useEffect(() => clearTimers, [clearTimers]);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape") {
				return;
			}
			if (activeMenu) {
				event.preventDefault();
				closeDesktopMenu(true);
			} else if (mobileOpen) {
				event.preventDefault();
				setMobileOpen(false);
				mobileTriggerRef.current?.focus();
			}
		};

		const onPointerDown = (event: PointerEvent) => {
			if (!wrapperRef.current?.contains(event.target as Node)) {
				setActiveMenu(null);
			}
		};

		document.addEventListener("keydown", onKeyDown);
		document.addEventListener("pointerdown", onPointerDown);

		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.removeEventListener("pointerdown", onPointerDown);
		};
	}, [activeMenu, mobileOpen, closeDesktopMenu]);

	useEffect(() => {
		const container = wrapperRef.current;
		if (!container) {
			return;
		}
		container.addEventListener("mouseenter", clearTimers);
		container.addEventListener("mouseleave", scheduleClose);
		return () => {
			container.removeEventListener("mouseenter", clearTimers);
			container.removeEventListener("mouseleave", scheduleClose);
		};
	}, [clearTimers, scheduleClose]);

	return (
		<header ref={wrapperRef} className="fixed inset-x-0 top-4 z-50 px-5 sm:px-6 lg:px-4 md:top-6">
			<div className="relative mx-auto w-full max-w-[996px]">
				<nav
					aria-label="Main navigation"
					className="flex h-12 items-center justify-between gap-4 rounded-full bg-white py-2 pr-3 pl-4 shadow-[0_6px_24px_rgba(0,0,0,0.1)] md:h-14 md:pr-2 md:pl-5 md:shadow-[0_8px_30px_rgba(0,0,0,0.1)]"
				>
					<BrandWordmark
						siteName={siteName}
						logoUrl={logoUrl}
						logoAlt={logoAlt}
						compact
						onNavigate={() => {
							setActiveMenu(null);
							setMobileOpen(false);
						}}
					/>

					<div className="hidden items-center gap-1 lg:flex">
						{visibleItems.map((item) => {
							if (item.kind === "services_megamenu") {
								const isOpen = activeMenu === "services";
								return (
									<button
										key={item.id}
										ref={servicesTriggerRef}
										type="button"
										aria-expanded={isOpen}
										aria-controls="desktop-services-megamenu"
										onMouseEnter={() => scheduleOpen("services")}
										onClick={() => {
											clearTimers();
											setActiveMenu(isOpen ? null : "services");
										}}
										className={cn(
											"inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky",
											isOpen
												? "bg-card-hover text-brand-navy"
												: "text-ink hover:bg-smoke hover:text-brand-navy",
										)}
									>
										<span>{item.label}</span>
										<ChevronDown
											className={cn(
												"size-3.5 transition-transform duration-200",
												isOpen && "rotate-180",
											)}
											aria-hidden="true"
										/>
									</button>
								);
							}

							if (item.kind === "resources_megamenu") {
								const isOpen = activeMenu === "resources";
								return (
									<button
										key={item.id}
										ref={resourcesTriggerRef}
										type="button"
										aria-expanded={isOpen}
										aria-controls="desktop-resources-megamenu"
										onMouseEnter={() => scheduleOpen("resources")}
										onClick={() => {
											clearTimers();
											setActiveMenu(isOpen ? null : "resources");
										}}
										className={cn(
											"inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky",
											isOpen
												? "bg-card-hover text-brand-navy"
												: "text-ink hover:bg-smoke hover:text-brand-navy",
										)}
									>
										<span>{item.label}</span>
										<ChevronDown
											className={cn(
												"size-3.5 transition-transform duration-200",
												isOpen && "rotate-180",
											)}
											aria-hidden="true"
										/>
									</button>
								);
							}

							return (
								<Link
									key={item.id}
									href={item.href}
									onMouseEnter={() => scheduleClose()}
									onClick={() => setActiveMenu(null)}
									className="rounded-full px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-smoke hover:text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
								>
									{item.label}
								</Link>
							);
						})}
					</div>

					<div className="flex items-center gap-2">
						{ctaLabel && ctaHref ? (
							<div className="hidden lg:block">
								<PillButton
									href={ctaHref}
									variant="navy"
									size="sm"
									showArrow
									cursorLabel="Join ↗"
									className="h-10 bg-ink px-4 text-sm text-white hover:bg-brand-navy"
								>
									{ctaLabel}
								</PillButton>
							</div>
						) : null}

						<button
							ref={mobileTriggerRef}
							type="button"
							aria-expanded={mobileOpen}
							aria-controls="mobile-floating-drawer"
							aria-label={mobileOpen ? "Close menu" : "Open menu"}
							onClick={() => setMobileOpen((prev) => !prev)}
							className="inline-flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-smoke focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky lg:hidden"
						>
							{mobileOpen ? (
								<X className="size-5" aria-hidden="true" />
							) : (
								<span className="flex w-6 flex-col gap-1.5" aria-hidden="true">
									<span className="h-[1.75px] w-full rounded-full bg-ink" />
									<span className="h-[1.75px] w-full rounded-full bg-ink" />
								</span>
							)}
						</button>
					</div>
				</nav>
			</div>

			{activeMenu === "services" ? (
				<div className="hidden w-full pt-2.5 lg:block">
					<ServicesMegamenu
						id="desktop-services-megamenu"
						header={servicesHeader}
						services={services}
						onClose={() => closeDesktopMenu(false)}
					/>
				</div>
			) : null}

			{activeMenu === "resources" ? (
				<div className="hidden w-full pt-2.5 lg:block">
					<ResourcesMegamenu
						id="desktop-resources-megamenu"
						header={resourcesHeader}
						cards={resourceCards}
						spotlight={spotlight}
						onClose={() => closeDesktopMenu(false)}
					/>
				</div>
			) : null}

			<MobileFloatingDrawer
				open={mobileOpen}
				navItems={visibleItems}
				services={services}
				resourceCards={resourceCards}
				onClose={() => setMobileOpen(false)}
			/>
		</header>
	);
}
