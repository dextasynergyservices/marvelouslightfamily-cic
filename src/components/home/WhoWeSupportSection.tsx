"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { z } from "zod";
import { ServiceTagPill } from "@/components/design-system";
import { cn } from "@/lib/utils";
import type { editorialHoverListSchema } from "@/lib/validators/sections";

export type WhoWeSupportContent = z.infer<typeof editorialHoverListSchema>;

/**
 * Roveia Section 2 ("Who We Support" — borderless `font-light` editorial typography):
 * Mobile stacks `#002870` dark navy cards directly;
 * Desktop uses generous open vertical spacing without hairline box dividers, popping a
 * gently tilted (`-rotate-2`) `#002870` spotlight card on hover or focus.
 */
export function WhoWeSupportSection({ data }: { data: WhoWeSupportContent }) {
	const [activeIndex, setActiveIndex] = useState(0);
	const activeRow = data.rows[activeIndex] ?? data.rows[0];

	if (!activeRow) {
		return null;
	}

	return (
		<section className="bg-white px-4 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
			<div className="mx-auto max-w-[1320px]">
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					{data.eyebrow}
				</p>

				{/* Mobile Stacked Dark Navy Cards */}
				<div className="mt-6 space-y-4 lg:hidden">
					{data.rows.map((row) => (
						<Link
							key={row.indexLabel}
							href={row.href}
							className="block rounded-[24px] bg-brand-navy p-6 text-white shadow-sm transition-transform hover:-translate-y-0.5"
						>
							<div className="flex items-start justify-between gap-3">
								<span className="font-mono text-xs text-brand-gold">{row.indexLabel}</span>
								<ArrowUpRight className="size-5 text-brand-gold" aria-hidden="true" />
							</div>
							<h2 className="mt-3 text-xl font-light">{row.cardTitle}</h2>
							<p className="mt-2 text-sm leading-relaxed text-brand-ice/85">{row.description}</p>
							<div className="mt-4 flex flex-wrap gap-2">
								{row.highlights.map((item) => (
									<ServiceTagPill
										key={item}
										label={item}
										tone="ice"
										className="border-white/15 bg-white/10 text-white"
									/>
								))}
							</div>
							{row.footerBadge ? (
								<p className="mt-4 text-xs font-semibold text-brand-gold">
									{row.footerBadge} &rarr;
								</p>
							) : null}
						</Link>
					))}
				</div>

				{/* Desktop Borderless Light Editorial List + Tilted Navy Spotlight */}
				<div className="mt-10 hidden items-center gap-12 lg:grid lg:grid-cols-12">
					<div className="space-y-4 lg:col-span-7">
						{data.rows.map((row, index) => {
							const isActive = index === activeIndex;
							return (
								<Link
									key={row.indexLabel}
									href={row.href}
									onMouseEnter={() => setActiveIndex(index)}
									onFocus={() => setActiveIndex(index)}
									data-cursor-label="Open ↗"
									className={cn(
										"group flex min-h-[84px] items-baseline justify-between gap-6 py-2 transition-colors duration-200",
										isActive ? "text-ink" : "text-ink/35 hover:text-ink/80",
									)}
								>
									<div className="flex items-baseline gap-5">
										<span className="font-mono text-xs text-brand-teal">{row.indexLabel}</span>
										<span className="text-[34px] font-light leading-[1.15] tracking-[-1px] xl:text-[46px]">
											{row.title}
										</span>
									</div>
								</Link>
							);
						})}
					</div>

					<div className="lg:col-span-5">
						<Link
							href={activeRow.href}
							data-cursor-label="Open ↗"
							className="block rounded-[24px] bg-brand-navy p-8 text-white shadow-[0_24px_60px_rgba(0,40,112,0.2)] transition-transform duration-300 lg:-rotate-2 hover:lg:rotate-0"
						>
							<div className="flex items-center justify-between gap-2">
								{activeRow.footerBadge ? (
									<span className="rounded-full bg-brand-gold px-3 py-1 text-xs font-semibold text-brand-navy">
										{activeRow.footerBadge}
									</span>
								) : null}
								<ArrowUpRight className="size-5 text-brand-gold" aria-hidden="true" />
							</div>
							<h3 className="mt-5 text-2xl font-light leading-snug text-white">
								{activeRow.cardTitle}
							</h3>
							<p className="mt-3 text-sm leading-relaxed text-brand-ice/85">
								{activeRow.description}
							</p>
							<div className="mt-5 flex flex-wrap gap-2">
								{activeRow.highlights.map((item) => (
									<ServiceTagPill
										key={item}
										label={item}
										tone="ice"
										className="border-white/15 bg-white/10 text-white"
									/>
								))}
							</div>
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}
