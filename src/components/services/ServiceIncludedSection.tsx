import { CheckCircle2 } from "lucide-react";
import { AboutReveal } from "@/components/about/AboutReveal";
import {
	AccentHeadline,
	FramedSection,
	PillButton,
	resolveLucideIcon,
} from "@/components/design-system";
import type { ResolvedServiceItem } from "@/lib/queries/page-data";

/**
 * Roveia-matched dark frosted "Engine" split for `/services/[slug]` ("What's Included"),
 * paired cleanly with a crisp white 3-column Outcomes Bento card section on `#F2F2F2`.
 */
export function ServiceIncludedSection({ service }: { service: ResolvedServiceItem }) {
	const detail = service.detailSectionsJson;
	if (!detail) {
		return null;
	}

	const items = detail.items ?? [];
	const outcomes = detail.outcomes ?? [];

	return (
		<div className="space-y-2">
			<section className="px-3 sm:px-4">
				<AboutReveal>
					<div className="relative overflow-hidden rounded-[24px] bg-[#0B0D12] px-6 py-14 text-white sm:rounded-[32px] sm:px-10 sm:py-20 lg:px-14">
						<div
							aria-hidden="true"
							className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-brand-navy/70 blur-3xl"
						/>

						<div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
							<div data-reveal className="space-y-6 lg:col-span-5">
								{detail.eyebrow ? (
									<p className="text-xs font-semibold tracking-widest text-brand-sky uppercase">
										{detail.eyebrow}
									</p>
								) : null}

								{detail.heading ? (
									<AccentHeadline
										as="h2"
										size="h2"
										text={detail.heading}
										accentTone="sky"
										className="font-light text-white"
									/>
								) : null}

								<p className="text-sm leading-relaxed text-white/65 sm:text-base">
									Rather than focusing only on what a child finds difficult, we understand the whole
									child—their strengths, sensory preferences, and what helps them thrive.
								</p>

								<div className="pt-2">
									<PillButton href="/contact" variant="primary" size="md" showArrow>
										Speak With Our Team
									</PillButton>
								</div>
							</div>

							{items.length > 0 ? (
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
									{items.map((item) => {
										const Icon = resolveLucideIcon(item.iconName);
										return (
											<article
												key={item.title}
												data-reveal
												className="rounded-[20px] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xs transition-colors hover:bg-white/[0.09] sm:p-7"
											>
												<span className="mb-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-brand-sky">
													<Icon className="size-5" aria-hidden="true" />
												</span>
												<h3 className="text-xl font-light text-white">{item.title}</h3>
												<p className="mt-2 text-sm leading-relaxed text-white/70">
													{item.description}
												</p>
											</article>
										);
									})}
								</div>
							) : null}
						</div>
					</div>
				</AboutReveal>
			</section>

			{outcomes.length > 0 ? (
				<FramedSection surface="smoke">
					<AboutReveal>
						<div className="mx-auto max-w-[1280px] space-y-6">
							<div data-reveal>
								<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
									Expected Impact
								</p>
								<h3 className="mt-2 text-2xl font-light tracking-[-0.4px] text-ink sm:text-3xl">
									{detail.outcomesHeading ?? "How this supports children & families"}
								</h3>
							</div>

							<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
								{outcomes.map((outcome) => (
									<div
										key={outcome}
										data-reveal
										className="flex items-start gap-3 rounded-[24px] bg-white p-6 shadow-2xs sm:p-7"
									>
										<CheckCircle2
											className="mt-0.5 size-5 shrink-0 text-brand-teal"
											aria-hidden="true"
										/>
										<p className="text-sm leading-relaxed text-ink/85 sm:text-base">{outcome}</p>
									</div>
								))}
							</div>
						</div>
					</AboutReveal>
				</FramedSection>
			) : null}
		</div>
	);
}
