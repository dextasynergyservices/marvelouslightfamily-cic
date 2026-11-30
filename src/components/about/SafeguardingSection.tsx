import { CheckCircle2, ShieldCheck } from "lucide-react";
import type { z } from "zod";
import { AccentHeadline, FramedSection, PillButton } from "@/components/design-system";
import type { safeguardingBlockSchema } from "@/lib/validators/sections";
import { AboutReveal } from "./AboutReveal";

export type SafeguardingContent = z.infer<typeof safeguardingBlockSchema>;

/** Deep Royal Navy framed Safeguarding, Safety & Inclusion section linking to full `/safeguarding`. */
export function SafeguardingSection({ data }: { data: SafeguardingContent }) {
	return (
		<FramedSection surface="navy">
			<AboutReveal>
				<div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
					<div data-reveal className="space-y-5 lg:col-span-6">
						<span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-brand-gold">
							<ShieldCheck className="size-4" aria-hidden="true" />
							<span>{data.eyebrow}</span>
						</span>
						<AccentHeadline
							as="h2"
							size="h2"
							text={data.heading}
							accentPhrase="Safeguarding"
							accentTone="gold"
							className="font-light text-white"
						/>
						<p className="text-sm leading-relaxed text-brand-ice/85 sm:text-base">{data.summary}</p>
						<div className="pt-2">
							<PillButton href={data.policyHref} variant="gold" size="md" showArrow>
								Read Full Safeguarding Commitment
							</PillButton>
						</div>
					</div>

					<div className="space-y-3 lg:col-span-6">
						{data.commitments.map((item) => (
							<div
								key={item}
								data-reveal
								className="flex items-start gap-3 rounded-[20px] border border-white/12 bg-white/8 p-5"
							>
								<CheckCircle2
									className="mt-0.5 size-5 shrink-0 text-brand-gold"
									aria-hidden="true"
								/>
								<p className="text-sm leading-relaxed text-white sm:text-base">{item}</p>
							</div>
						))}
					</div>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
