import type { z } from "zod";
import { AccentHeadline } from "@/components/design-system";
import type { approachStepsSchema } from "@/lib/validators/sections";

export type ApproachStepsContent = z.infer<typeof approachStepsSchema>;

/**
 * Roveia Section 6 ("3 Step Program" — `steps/65/media_0.png`):
 * Deep charcoal `#242936` rounded `28px` canvas with zero internal borders/boxes,
 * pairing a large `font-light` heading on the left with generously spaced `Step N` blocks on the right.
 */
export function ChildCentredApproachSection({ data }: { data: ApproachStepsContent }) {
	return (
		<section className="px-3 py-2 sm:px-4">
			<div className="relative w-full overflow-hidden rounded-[28px] bg-[#242936] px-6 py-16 text-white sm:px-10 sm:py-24 lg:px-16 lg:py-28">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -top-24 left-[28%] size-80 rounded-full bg-brand-teal/15 blur-[100px]"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -bottom-24 right-[10%] size-96 rounded-full bg-brand-sky/15 blur-[110px]"
				/>

				<div className="relative z-10 mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
					<div className="space-y-6 lg:col-span-5">
						<AccentHeadline
							as="h2"
							size="h2"
							text={data.heading}
							accentPhrase="Child-Centred"
							accentTone="sky"
							className="font-light leading-[1.1] tracking-[-1.2px] text-white sm:text-[52px]"
						/>
						<p className="max-w-md text-base leading-relaxed font-light text-white/65 italic sm:text-lg">
							&ldquo;{data.guidingQuote}&rdquo;
						</p>
					</div>

					<div className="space-y-12 lg:col-span-7 lg:space-y-16">
						{data.steps.map((step) => (
							<div key={step.stepLabel} className="space-y-3">
								<p className="flex items-center gap-3 text-lg font-light text-white/90 sm:text-xl">
									<span className="size-2.5 rounded-full bg-white" aria-hidden="true" />
									<span>{step.stepLabel}</span>
								</p>
								<h3 className="text-2xl font-light leading-[1.2] tracking-[-0.5px] text-white sm:text-[36px]">
									{step.title}
								</h3>
								<p className="max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
									{step.description}
								</p>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
