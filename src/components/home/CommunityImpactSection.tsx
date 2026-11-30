import { HeartHandshake } from "lucide-react";
import type { z } from "zod";
import { AccentHeadline, FramedSection, ServiceTagPill } from "@/components/design-system";
import { GsapScrollRig } from "@/components/motion/GsapScrollRig";
import { cn } from "@/lib/utils";
import type { impactCardsSchema } from "@/lib/validators/sections";

export type CommunityImpactContent = z.infer<typeof impactCardsSchema>;

/**
 * Roveia Section 7 ("Community Impact" on `#F2F2F2` rounded frame):
 * Mobile stacks un-tilted white cards vertically;
 * Desktop arranges cards with subtle alternating editorial tilts (`-rotate-1` / `rotate-1`).
 */
export function CommunityImpactSection({ data }: { data: CommunityImpactContent }) {
	return (
		<FramedSection surface="smoke">
			<GsapScrollRig>
				<div className="space-y-12">
					<div className="mx-auto max-w-3xl text-center">
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Expected Community Outcomes
						</p>
						<AccentHeadline
							as="h2"
							size="h2"
							text={data.headline}
							accentPhrase={data.accentPhrase}
							accentTone="teal"
							className="mt-3 text-ink"
						/>
					</div>

					<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-7">
						{data.cards.map((card, index) => (
							<article
								key={`${card.tag}-${card.attribution}`}
								data-reveal=""
								className={cn(
									"flex flex-col justify-between rounded-[24px] bg-white p-7 shadow-xs transition-transform duration-300 sm:p-9",
									index % 2 === 0 ? "lg:-rotate-1" : "lg:rotate-1",
									"hover:lg:rotate-0",
								)}
							>
								<div>
									<div className="mb-5 flex items-center justify-between gap-2">
										<ServiceTagPill label={card.tag} tone="ice" icon={HeartHandshake} />
									</div>
									<p className="text-lg font-normal leading-relaxed text-ink sm:text-xl">
										&ldquo;{card.quote}&rdquo;
									</p>
								</div>

								<p className="mt-6 border-t border-ink/10 pt-4 text-xs font-semibold tracking-wide text-brand-navy uppercase">
									{card.attribution}
								</p>
							</article>
						))}
					</div>
				</div>
			</GsapScrollRig>
		</FramedSection>
	);
}
