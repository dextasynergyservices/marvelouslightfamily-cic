import { HeartHandshake } from "lucide-react";
import type { z } from "zod";
import { AccentHeadline } from "@/components/design-system";
import type { partnersStripSchema } from "@/lib/validators/sections";
import { AboutReveal } from "./AboutReveal";

export type PartnersStripContent = z.infer<typeof partnersStripSchema>;

/** Clean community partners and National Lottery Community Fund attribution band. */
export function PartnersStripSection({ data }: { data: PartnersStripContent }) {
	return (
		<section className="bg-white px-4 py-14 sm:px-8 sm:py-20 lg:px-14">
			<AboutReveal>
				<div className="mx-auto max-w-[1320px] space-y-10">
					<div data-reveal className="max-w-2xl">
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Community Collaboration
						</p>
						<AccentHeadline
							as="h2"
							size="h3"
							text={data.heading}
							accentPhrase="Working With"
							accentTone="teal"
							className="mt-2 font-light text-ink"
						/>
						<p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
							{data.description}
						</p>
					</div>

					<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
						{data.partners.map((partner) => (
							<div
								key={partner.name}
								data-reveal
								className="flex items-start gap-4 rounded-[20px] bg-smoke p-6"
							>
								<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
									<HeartHandshake className="size-5" aria-hidden="true" />
								</span>
								<div>
									<h3 className="text-base font-medium text-brand-navy">{partner.name}</h3>
									<p className="mt-1 text-xs text-ink-muted">{partner.role}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
