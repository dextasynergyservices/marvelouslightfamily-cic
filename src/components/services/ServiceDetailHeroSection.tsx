import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AboutReveal } from "@/components/about/AboutReveal";
import {
	AccentHeadline,
	PillButton,
	resolveLucideIcon,
	ServiceTagPill,
} from "@/components/design-system";
import type { ResolvedServiceItem } from "@/lib/queries/page-data";

/**
 * Roveia-matched split hero for `/services/[slug]`, pairing an atmospheric silver-slate-blue
 * canvas and left display copy with either an editorial service image or a high-contrast
 * dark Service At-a-Glance card (eliminating empty image placeholders across all 7 slugs).
 */
export function ServiceDetailHeroSection({ service }: { service: ResolvedServiceItem }) {
	const hasImage =
		Boolean(service.cardImageUrl) &&
		(service.cardImageUrl?.startsWith("https://") || service.cardImageUrl?.startsWith("/"));
	const Icon = resolveLucideIcon(service.iconName);
	const isSendStaff = service.slug === "send-support-staff";

	return (
		<section className="px-3 pt-3 pb-2 sm:px-4 sm:pt-4">
			<AboutReveal>
				<div className="w-full rounded-[24px] bg-[linear-gradient(135deg,#F7FBFB_0%,#EEF8FA_40%,#DCF1F5_74%,#C8E7ED_100%)] px-5 pt-28 pb-10 sm:rounded-[32px] sm:px-10 sm:pt-36 sm:pb-14 lg:px-14">
					<div className="mx-auto max-w-[1280px]">
						<Link
							href="/services"
							data-reveal
							className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-brand-navy/70 uppercase transition-colors hover:text-brand-teal"
						>
							<ArrowLeft className="size-3.5" aria-hidden="true" />
							<span>All Services</span>
						</Link>

						<div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
							<div data-reveal className="space-y-6 lg:col-span-7">
								<div className="flex flex-wrap items-center gap-2">
									<span className="inline-flex items-center rounded-[10px] border border-brand-sky/35 bg-white px-3.5 py-1.5 text-xs font-medium text-ink shadow-2xs sm:text-sm">
										{service.eyebrow}
									</span>
									<ServiceTagPill
										label={isSendStaff ? "Homes, Schools & Nurseries" : "Ages 6–12 & Families"}
										tone="ice"
									/>
									<ServiceTagPill label="No Diagnosis Needed" tone="teal" />
								</div>

								<AccentHeadline
									as="h1"
									size="display"
									text={service.heroHeadline}
									accentPhrase={service.accentPhrase}
									accentTone="teal"
									className="text-[34px] leading-[1.12] font-normal tracking-[-0.025em] text-ink sm:text-[48px] lg:text-[56px]"
								/>

								<p className="max-w-2xl text-base leading-relaxed text-ink/65 sm:text-lg">
									{service.shortDescription}
								</p>

								<div className="flex flex-wrap gap-3 pt-1">
									<PillButton href="/contact" variant="primary" size="lg" showArrow>
										Enquire About This Service
									</PillButton>
									<PillButton
										href="/programmes/brilliant-minds-family-hub"
										variant="outline"
										size="lg"
									>
										Brilliant Minds Hub
									</PillButton>
								</div>
							</div>

							<div data-reveal className="lg:col-span-5">
								{hasImage && service.cardImageUrl ? (
									<div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-white shadow-sm">
										<Image
											src={service.cardImageUrl}
											alt={service.title}
											fill
											preload
											loading="eager"
											sizes="(max-width: 1024px) 100vw, 520px"
											className="object-cover"
										/>
									</div>
								) : (
									<aside className="relative overflow-hidden rounded-[24px] bg-[#0B0D12] p-7 text-white shadow-xl sm:p-8">
										<div
											aria-hidden="true"
											className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-brand-sky/20 blur-3xl"
										/>

										<div className="relative z-10 space-y-6">
											<div className="flex items-center justify-between gap-3">
												<span className="flex size-12 items-center justify-center rounded-full bg-white/10 text-brand-sky">
													<Icon className="size-6" aria-hidden="true" />
												</span>
												<span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-brand-ice">
													Non-Clinical Support
												</span>
											</div>

											<div>
												<p className="text-xs font-semibold tracking-widest text-brand-sky uppercase">
													At a Glance
												</p>
												<h2 className="mt-1.5 text-2xl font-light text-white">{service.title}</h2>
											</div>

											<div className="space-y-2.5 border-y border-white/12 py-5">
												<p className="text-xs font-medium tracking-wider text-white/55 uppercase">
													What This Covers
												</p>
												<ul className="space-y-2 text-sm text-white/85">
													{service.activityPillsJson.map((pill) => (
														<li key={pill} className="flex items-center gap-2.5">
															<CheckCircle2
																className="size-4 shrink-0 text-brand-sky"
																aria-hidden="true"
															/>
															<span>{pill}</span>
														</li>
													))}
												</ul>
											</div>

											<div className="space-y-2 text-xs text-white/75">
												<p className="flex items-start gap-2">
													<MapPin
														className="mt-0.5 size-4 shrink-0 text-brand-gold"
														aria-hidden="true"
													/>
													<span>
														{isSendStaff
															? "Delivered across family homes, schools, nurseries and community settings."
															: "Kingstanding Methodist Church Centre • Thursdays & Fridays, 4:00 PM – 6:00 PM."}
													</span>
												</p>
												<p className="flex items-center gap-2">
													<ShieldCheck
														className="size-4 shrink-0 text-brand-teal-light"
														aria-hidden="true"
													/>
													<span>No formal diagnosis required • Child-centred practice</span>
												</p>
											</div>
										</div>
									</aside>
								)}
							</div>
						</div>
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
