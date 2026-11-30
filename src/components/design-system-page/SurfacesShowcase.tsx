import {
	AccentHeadline,
	FadeMaskImage,
	FramedSection,
	PillButton,
} from "@/components/design-system";

/** Demonstrates framed `24px`-rounded section surfaces and masked media placeholders. */
export function SurfacesShowcase() {
	return (
		<FramedSection surface="navy">
			<div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
				<div className="space-y-4 lg:col-span-6">
					<p className="text-xs font-semibold tracking-widest text-brand-gold uppercase">
						04 &bull; Framed Surfaces &amp; Media
					</p>
					<AccentHeadline
						as="h2"
						size="h2"
						text="Dark navy framed containers built for contrast"
						accentPhrase="framed containers"
						accentTone="gold"
						className="text-white"
					/>
					<p className="text-sm leading-relaxed text-brand-ice/85 sm:text-base">
						Every page uses `FramedSection` with a clean `16px` white gutter framing rounded `24px`
						surfaces across `ice`, `smoke`, `white`, `navy`, `midnight`, and `teal`.
					</p>
					<div className="pt-2">
						<PillButton href="/" variant="gold" size="md" showArrow>
							Back to Home Hero
						</PillButton>
					</div>
				</div>

				<div className="lg:col-span-6">
					<FadeMaskImage
						src={null}
						alt="24px rounded media frame with soft bottom vignette mask"
						aspectClassName="aspect-[16/10]"
					/>
				</div>
			</div>
		</FramedSection>
	);
}
