import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline } from "@/components/design-system";

export interface ResourceListingHeroProps {
	eyebrow: string;
	headline: string;
	accentPhrase?: string;
	subtitle: string;
	showDividerMark?: boolean;
}

/**
 * Roveia `/blog` & `/case-studies` matched listing hero:
 * Soft diagonal silver-blue top wash melting cleanly into `#F2F2F2` page smoke,
 * centered `Manrope` display H1 (`70px` desktop / `36px` mobile), muted subtitle,
 * and centered `+` brand accent mark.
 */
export function ResourceListingHero({
	eyebrow,
	headline,
	accentPhrase,
	subtitle,
	showDividerMark = true,
}: ResourceListingHeroProps) {
	return (
		<section className="w-full bg-smoke px-3 pt-3 sm:px-4 sm:pt-4">
			<AboutReveal>
				<div className="w-full rounded-[24px] bg-[linear-gradient(155deg,#F7FBFB_0%,#EEF8FA_38%,#DCEFF3_65%,#F2F2F2_100%)] px-5 pt-28 pb-10 text-center sm:rounded-[32px] sm:px-10 sm:pt-36 sm:pb-14">
					<div data-reveal className="mx-auto max-w-[680px]">
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							{eyebrow}
						</p>
						<AccentHeadline
							as="h1"
							size="display"
							text={headline}
							accentPhrase={accentPhrase}
							accentTone="teal"
							className="mt-4 text-[36px] leading-[1.08] font-normal tracking-[-0.03em] text-ink sm:text-[56px] lg:text-[70px]"
						/>
						<p className="mx-auto mt-4 max-w-[560px] text-sm leading-[1.5] text-ink/60 sm:text-base">
							{subtitle}
						</p>

						{showDividerMark ? (
							<p aria-hidden="true" className="mt-8 text-2xl font-light text-brand-sky select-none">
								+
							</p>
						) : null}
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
