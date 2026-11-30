import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline, PillButton } from "@/components/design-system";

export interface ContactHubBannerSectionProps {
	invitationQuote: string;
}

/**
 * Roveia `/get-started` rounded white-to-sky gradient invitation card
 * featuring bold display type, muted subcopy, pill CTA, and subtle right halftone dots.
 */
export function ContactHubBannerSection({ invitationQuote }: ContactHubBannerSectionProps) {
	return (
		<section className="px-3 py-2 sm:px-4">
			<AboutReveal>
				<div
					data-reveal
					className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(125deg,#FFFFFF_0%,#FFFFFF_52%,#E2F5F8_78%,#13A5B8_100%)] px-6 py-12 sm:rounded-[32px] sm:px-10 sm:py-16 lg:px-14"
				>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute top-1/2 right-12 hidden size-64 -translate-y-1/2 rounded-full bg-[radial-gradient(#77498A_1.75px,transparent_1.75px)] [background-size:12px_12px] opacity-15 lg:block"
					/>

					<div className="relative z-10 max-w-[580px] space-y-5">
						<AccentHeadline
							as="h2"
							size="h2"
							text="Weekly spaces open at Brilliant Minds Family Hub"
							accentPhrase="Brilliant Minds"
							accentTone="teal"
							className="text-[35px] leading-[1.06] font-normal tracking-[-0.02em] text-ink lg:text-[56px]"
						/>

						<p className="text-sm leading-relaxed text-ink/65 sm:text-base">
							Join us Thursdays &amp; Fridays (4:00 PM – 6:00 PM) for children aged 6–12—inclusive
							sensory stations, creative arts, and parent/carer peer circles. {invitationQuote}
						</p>

						<div className="pt-2">
							<PillButton
								href="/programmes/brilliant-minds-family-hub"
								variant="primary"
								size="lg"
								showArrow
							>
								Register for the Hub
							</PillButton>
						</div>
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
