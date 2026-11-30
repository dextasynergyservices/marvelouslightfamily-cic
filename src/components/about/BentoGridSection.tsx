import { Check } from "lucide-react";
import type { z } from "zod";
import { AccentHeadline, FramedSection, ServiceTagPill } from "@/components/design-system";
import type { bentoGridSchema } from "@/lib/validators/sections";
import { AboutReveal } from "./AboutReveal";

export type BentoGridContent = z.infer<typeof bentoGridSchema>;

/** Roveia `#F2F2F2` smoke framed canvas housing crisp `#FFFFFF` `24px`-rounded Bento cards. */
export function BentoGridSection({ data }: { data: BentoGridContent }) {
	return (
		<FramedSection surface="smoke">
			<AboutReveal>
				<div className="space-y-10">
					<div data-reveal className="max-w-3xl">
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							{data.eyebrow}
						</p>
						<AccentHeadline
							as="h2"
							size="h2"
							text={data.heading}
							accentPhrase={data.accentPhrase}
							accentTone="teal"
							className="mt-3 font-light text-ink"
						/>
					</div>

					<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
						{data.cards.map((card) => (
							<article
								key={card.title}
								data-reveal
								className="flex flex-col justify-between rounded-[24px] bg-white p-7 shadow-2xs transition-colors duration-200 hover:bg-card-hover sm:p-8"
							>
								<div>
									{card.badge ? (
										<ServiceTagPill label={card.badge} tone="ice" className="mb-5" />
									) : null}
									<h3 className="text-2xl font-light tracking-[-0.4px] text-brand-navy">
										{card.title}
									</h3>
									<p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
										{card.description}
									</p>
								</div>

								{card.bullets && card.bullets.length > 0 ? (
									<ul className="mt-6 space-y-2 border-t border-ink/10 pt-4 text-xs text-ink-muted sm:text-sm">
										{card.bullets.map((bullet) => (
											<li key={bullet} className="flex items-start gap-2">
												<Check
													className="mt-0.5 size-4 shrink-0 text-brand-teal"
													aria-hidden="true"
												/>
												<span>{bullet}</span>
											</li>
										))}
									</ul>
								) : null}
							</article>
						))}
					</div>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
