import { CalendarDays, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline, PillButton } from "@/components/design-system";

export interface ServicesHeroSectionProps {
	eyebrow?: string;
	heading?: string;
	accentPhrase?: string;
	subtitle?: string;
}

const HERO_HIGHLIGHTS = [
	{
		label: "Weekly Family Hub",
		value: "Thursdays & Fridays",
		detail: "4:00 PM – 6:00 PM for children aged 6–12",
		icon: CalendarDays,
	},
	{
		label: "SEND Support Staff",
		value: "Homes, Schools & Nurseries",
		detail: "Non-clinical supervision, play & social development",
		icon: Users,
	},
	{
		label: "Open Access Ethos",
		value: "No Diagnosis Required",
		detail: "Welcoming every child & family without barriers",
		icon: ShieldCheck,
	},
] as const;

const TRUST_ITEMS = [
	"The National Lottery Community Fund",
	"Kingstanding Methodist Church",
	"Child-Centred Practice",
	"DBS Checked Team",
] as const;

/**
 * Roveia-matched atmospheric silver-slate-blue framed hero for `/services`,
 * pairing monumental light typography with a 3-column summary highlight strip
 * and grounded trust bar.
 */
export function ServicesHeroSection({
	eyebrow = "What We Provide",
	heading = "Inclusive services built around every child's strengths",
	accentPhrase = "every child's strengths",
	subtitle = "From weekly sensory and creative play at Brilliant Minds Family Hub to trained non-clinical SEND support staff across family homes, schools and nurseries.",
}: ServicesHeroSectionProps) {
	return (
		<section className="px-3 pt-3 pb-2 sm:px-4 sm:pt-4">
			<AboutReveal>
				<div className="w-full rounded-[24px] bg-[linear-gradient(135deg,#F7FBFB_0%,#EEF8FA_40%,#DCF1F5_74%,#C8E7ED_100%)] px-5 pt-28 pb-10 sm:rounded-[32px] sm:px-10 sm:pt-36 sm:pb-14 lg:px-14">
					<div className="mx-auto max-w-[1280px]">
						<div data-reveal className="max-w-4xl">
							<span className="inline-flex items-center rounded-[10px] border border-brand-sky/35 bg-white px-4 py-1.5 text-xs font-medium text-ink shadow-2xs sm:text-sm">
								{eyebrow}
							</span>

							<AccentHeadline
								as="h1"
								size="display"
								text={heading}
								accentPhrase={accentPhrase}
								accentTone="teal"
								className="mt-6 text-[36px] leading-[1.1] font-normal tracking-[-0.025em] text-ink sm:text-[52px] lg:text-[66px]"
							/>

							<p className="mt-5 max-w-2xl text-base leading-relaxed text-ink/65 sm:text-lg">
								{subtitle}
							</p>

							<div className="mt-8 flex flex-wrap items-center gap-3">
								<PillButton
									href="/programmes/brilliant-minds-family-hub"
									variant="primary"
									size="lg"
									showArrow
								>
									Join Brilliant Minds Hub
								</PillButton>
								<PillButton href="/contact" variant="outline" size="lg">
									Enquire With Our Team
								</PillButton>
							</div>
						</div>

						<div data-reveal className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3 sm:mt-12">
							{HERO_HIGHLIGHTS.map((item) => {
								const Icon = item.icon;
								return (
									<div
										key={item.label}
										className="rounded-[20px] bg-white/85 p-5 shadow-2xs backdrop-blur-xs sm:p-6"
									>
										<div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-brand-teal uppercase">
											<Icon className="size-4 shrink-0" aria-hidden="true" />
											<span>{item.label}</span>
										</div>
										<p className="mt-2.5 text-lg font-medium text-brand-navy sm:text-xl">
											{item.value}
										</p>
										<p className="mt-1 text-xs leading-relaxed text-ink/65 sm:text-sm">
											{item.detail}
										</p>
									</div>
								);
							})}
						</div>

						<div
							data-reveal
							className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-brand-navy/10 pt-6 text-xs text-ink/65 sm:text-sm"
						>
							<span className="inline-flex items-center gap-1.5 font-medium text-brand-navy">
								<HeartHandshake className="size-4 text-brand-teal" aria-hidden="true" />
								<span>Supported by:</span>
							</span>
							{TRUST_ITEMS.map((item) => (
								<span key={item} className="font-normal">
									{item}
								</span>
							))}
						</div>
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
