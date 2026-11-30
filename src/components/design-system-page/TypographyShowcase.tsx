import { AccentHeadline, FramedSection } from "@/components/design-system";

/** Showcases responsive Manrope typography scales and safe `AccentHeadline` phrase highlighting. */
export function TypographyShowcase() {
	return (
		<FramedSection surface="smoke">
			<div className="space-y-8">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						02 &bull; Typography
					</p>
					<AccentHeadline
						as="h2"
						size="h2"
						text="Manrope scale & accent headlines"
						accentPhrase="accent headlines"
						accentTone="teal"
						className="mt-2 text-ink"
					/>
				</div>

				<div className="divide-y divide-ink/10 rounded-[20px] border border-ink/10 bg-white px-5 sm:px-8">
					<div className="py-6">
						<p className="mb-2 font-mono text-xs text-ink-muted">
							size=&quot;display&quot; (34px &rarr; 68px)
						</p>
						<AccentHeadline
							as="h3"
							size="display"
							text="Where every child belongs"
							accentPhrase="every child"
							accentTone="teal"
						/>
					</div>

					<div className="py-6">
						<p className="mb-2 font-mono text-xs text-ink-muted">
							size=&quot;h2&quot; (28px &rarr; 48px)
						</p>
						<AccentHeadline
							as="h3"
							size="h2"
							text="Sensory, creative & supportive spaces"
							accentPhrase="supportive spaces"
							accentTone="sky"
						/>
					</div>

					<div className="py-6">
						<p className="mb-2 font-mono text-xs text-ink-muted">
							size=&quot;h3&quot; (22px &rarr; 32px)
						</p>
						<AccentHeadline
							as="h3"
							size="h3"
							text="Designed for calm, accessible family navigation"
							accentPhrase="accessible family navigation"
							accentTone="teal"
						/>
					</div>

					<div className="py-6">
						<p className="mb-2 font-mono text-xs text-ink-muted">Body &amp; Muted Copy</p>
						<p className="max-w-2xl text-base leading-relaxed text-ink">
							Primary body copy stays sharp (`#101010`), paired with balanced `ink-muted`
							descriptions (`rgb(16 16 16 / 0.64)`) for effortless reading across mobile and desktop
							screens.
						</p>
					</div>
				</div>
			</div>
		</FramedSection>
	);
}
