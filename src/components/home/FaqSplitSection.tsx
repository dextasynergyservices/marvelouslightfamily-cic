"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { z } from "zod";
import { AccentHeadline, PillButton } from "@/components/design-system";
import { cn } from "@/lib/utils";
import type { faqSplitSchema } from "@/lib/validators/sections";

export type FaqSplitContent = z.infer<typeof faqSplitSchema>;

/**
 * Roveia Section 8 (FAQ Split — `steps/75` & `steps/80`):
 * Borderless asymmetric 2-column layout with large `font-light` display heading left,
 * generous open spacing between rows right, and compact `32px` solid `#101010` circle
 * `→` arrow rotating `-45deg` (`↗`) on expand.
 */
export function FaqSplitSection({ data }: { data: FaqSplitContent }) {
	const [openIndex, setOpenIndex] = useState<number | null>(0);

	return (
		<section className="bg-white px-4 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
			<div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
				<div className="space-y-6 lg:col-span-5">
					<AccentHeadline
						as="h2"
						size="h2"
						text={data.heading}
						accentPhrase="Popular Questions"
						accentTone="teal"
						className="font-light leading-[1.1] tracking-[-1.2px] text-ink sm:text-[54px]"
					/>
					<p className="max-w-sm text-sm leading-relaxed text-ink/55 sm:text-base">
						Have a specific sensory or support question? Reach out directly to our Kingstanding team
						anytime.
					</p>
					<div className="pt-1">
						<PillButton href="/contact" variant="outline" size="md" showArrow>
							Ask a Question
						</PillButton>
					</div>
				</div>

				<div className="space-y-6 lg:col-span-7">
					{data.items.map((item, index) => {
						const isOpen = openIndex === index;
						const panelId = `home-faq-panel-${index}`;
						return (
							<div key={item.question} className="pb-2">
								<button
									type="button"
									aria-expanded={isOpen}
									aria-controls={panelId}
									onClick={() => setOpenIndex(isOpen ? null : index)}
									className="flex w-full items-center justify-between gap-4 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
								>
									<span className="text-lg font-normal text-ink sm:text-[20px]">
										{item.question}
									</span>
									<span
										aria-hidden="true"
										className={cn(
											"flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform duration-200",
											isOpen && "-rotate-45 bg-brand-teal",
										)}
									>
										<ArrowRight className="size-4" />
									</span>
								</button>

								<div
									id={panelId}
									className={cn(
										"grid transition-all duration-200",
										isOpen ? "grid-rows-[1fr] pt-3 pb-3" : "grid-rows-[0fr]",
									)}
								>
									<div className="overflow-hidden">
										<p className="max-w-[90%] text-[15px] leading-relaxed text-ink/55">
											{item.answer}
										</p>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
