import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline, PillButton } from "@/components/design-system";
import type { ResolvedServiceItem } from "@/lib/queries/page-data";
import { SEND_SERVICE_SLUG, WORK_WITH_US_HREF } from "@/lib/send-vacancy";

/**
 * Roveia-matched dark section ("Built For Every Stage"):
 * Upper hairline-separated directory rows linking directly into each service slug,
 * followed by a 3-column support pathway comparison with an inverted white center card
 * spotlighting `SEND Support Staff`.
 */
export function ServicesStackSection({ services }: { services: ResolvedServiceItem[] }) {
	const sendService = services.find((service) => service.slug === SEND_SERVICE_SLUG);
	return (
		<section className="px-3 py-2 sm:px-4">
			<AboutReveal>
				<div className="relative overflow-hidden rounded-[24px] bg-[#0B0D12] px-6 py-14 text-white sm:rounded-[32px] sm:px-10 sm:py-20 lg:px-14">
					<div
						aria-hidden="true"
						className="pointer-events-none absolute -top-28 right-0 size-96 rounded-full bg-brand-navy/60 blur-3xl"
					/>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-brand-sky/15 blur-3xl"
					/>

					<div className="relative z-10 mx-auto max-w-[1280px] space-y-14">
						<div data-reveal className="max-w-3xl">
							<p className="text-xs font-semibold tracking-widest text-brand-sky uppercase">
								Tailored Pathways
							</p>
							<AccentHeadline
								as="h2"
								size="h2"
								text="Built for every setting children learn and grow in"
								accentPhrase="learn and grow"
								accentTone="sky"
								className="mt-3 font-light text-white"
							/>
						</div>

						{/* Hairline-separated horizontal service directory rows */}
						<div data-reveal className="divide-y divide-white/12 border-y border-white/12">
							{services.slice(0, 4).map((service) => (
								<Link
									key={service.id}
									href={`/services/${service.slug}`}
									className="group flex flex-col justify-between gap-4 py-6 transition-colors hover:bg-white/[0.02] md:flex-row md:items-center md:px-2"
								>
									<div className="flex items-center gap-3">
										<h3 className="text-2xl font-light text-white transition-colors group-hover:text-brand-ice sm:text-3xl">
											{service.title}
										</h3>
										<ArrowUpRight
											className="size-5 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-sky"
											aria-hidden="true"
										/>
									</div>

									<div className="flex flex-wrap gap-2 md:justify-end">
										{service.activityPillsJson.map((pill) => (
											<span
												key={pill}
												className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/80"
											>
												{pill}
											</span>
										))}
									</div>
								</Link>
							))}
						</div>

						{/* 3-Column Pathway Cards with inverted white spotlight for SEND Support Staff */}
						<div data-reveal className="grid grid-cols-1 gap-5 lg:grid-cols-3">
							<article className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#14171F] p-7 sm:p-8">
								<div>
									<h3 className="text-3xl font-light text-white">Weekly Family Hub</h3>
									<p className="mt-2 text-sm leading-relaxed text-white/65">
										Thursdays &amp; Fridays, 4:00 PM – 6:00 PM at Kingstanding Methodist Church
										Centre for children aged 6–12.
									</p>

									<ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm text-white/80">
										<li className="flex items-start gap-2.5">
											<CheckCircle2
												className="mt-0.5 size-4 shrink-0 text-brand-sky"
												aria-hidden="true"
											/>
											<span>Sensory stations, crafts &amp; kitchen life skills</span>
										</li>
										<li className="flex items-start gap-2.5">
											<CheckCircle2
												className="mt-0.5 size-4 shrink-0 text-brand-sky"
												aria-hidden="true"
											/>
											<span>Supported social interaction and active play</span>
										</li>
										<li className="flex items-start gap-2.5">
											<CheckCircle2
												className="mt-0.5 size-4 shrink-0 text-brand-sky"
												aria-hidden="true"
											/>
											<span>No formal SEND diagnosis required to join</span>
										</li>
									</ul>
								</div>

								<div className="mt-8">
									<PillButton
										href="/programmes/brilliant-minds-family-hub"
										variant="outline"
										size="md"
										showArrow
									>
										Register for the Hub
									</PillButton>
								</div>
							</article>

							{sendService && (
								<article className="flex flex-col justify-between rounded-[24px] bg-white p-7 text-ink ring-2 ring-brand-sky sm:p-8">
									<div>
										<div className="flex flex-wrap items-center justify-between gap-2">
											<h3 className="text-3xl font-light text-ink">SEND Support Staff</h3>
											<span className="rounded-full bg-brand-sky/15 px-3 py-1 text-xs font-semibold text-brand-navy">
												Homes, Schools &amp; Nurseries
											</span>
										</div>
										<p className="mt-2 text-sm leading-relaxed text-ink-muted">
											{sendService.shortDescription}
										</p>
										{sendService.detailSectionsJson?.vacancy?.status === "open" && (
											<a
												href={WORK_WITH_US_HREF}
												className="mt-3 inline-block font-medium text-brand-navy underline underline-offset-4"
											>
												Work With Us
											</a>
										)}
										<ul className="mt-6 space-y-3 border-t border-ink/10 pt-6 text-sm text-ink/85">
											<li className="flex items-start gap-2.5">
												<CheckCircle2
													className="mt-0.5 size-4 shrink-0 text-brand-teal"
													aria-hidden="true"
												/>
												<span>Supervision, companionship &amp; play facilitation</span>
											</li>
											<li className="flex items-start gap-2.5">
												<CheckCircle2
													className="mt-0.5 size-4 shrink-0 text-brand-teal"
													aria-hidden="true"
												/>
												<span>Learning activities &amp; social development support</span>
											</li>
											<li className="flex items-start gap-2.5">
												<CheckCircle2
													className="mt-0.5 size-4 shrink-0 text-brand-teal"
													aria-hidden="true"
												/>
												<span>
													Flexible placement across homes, schools, nurseries &amp; community
													settings
												</span>
											</li>
										</ul>
									</div>

									<div className="mt-8">
										<PillButton
											href="/services/send-support-staff"
											variant="primary"
											size="md"
											showArrow
										>
											Explore SEND Support Staff
										</PillButton>
									</div>
								</article>
							)}

							<article className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#14171F] p-7 sm:p-8">
								<div>
									<h3 className="text-3xl font-light text-white">Parents &amp; Signposting</h3>
									<p className="mt-2 text-sm leading-relaxed text-white/65">
										Practical parent workshops, peer circles and informal guidance connecting
										families with Birmingham services.
									</p>

									<ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm text-white/80">
										<li className="flex items-start gap-2.5">
											<CheckCircle2
												className="mt-0.5 size-4 shrink-0 text-brand-sky"
												aria-hidden="true"
											/>
											<span>Practical sensory &amp; routine strategies for home</span>
										</li>
										<li className="flex items-start gap-2.5">
											<CheckCircle2
												className="mt-0.5 size-4 shrink-0 text-brand-sky"
												aria-hidden="true"
											/>
											<span>Peer relationships so carers never feel isolated</span>
										</li>
										<li className="flex items-start gap-2.5">
											<CheckCircle2
												className="mt-0.5 size-4 shrink-0 text-brand-sky"
												aria-hidden="true"
											/>
											<span>Trusted signposting alongside schools &amp; local partners</span>
										</li>
									</ul>
								</div>

								<div className="mt-8">
									<PillButton
										href="/services/parent-workshops-and-support"
										variant="outline"
										size="md"
										showArrow
									>
										View Parent Support
									</PillButton>
								</div>
							</article>
						</div>
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
