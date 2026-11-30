import type { z } from "zod";
import { AccentHeadline, FramedSection, PillButton } from "@/components/design-system";
import type { ctaBannerSchema } from "@/lib/validators/sections";

export type FinalCtaContent = z.infer<typeof ctaBannerSchema>;

/**
 * Roveia Section 9 (Deep Royal Navy `#002870` Pre-Footer Community Invitation Card):
 * Presents Marvellous Light Family CIC's closing invitation cleanly above the
 * white-to-cloud-wave footer.
 */
export function FinalCtaSection({ data }: { data: FinalCtaContent }) {
	return (
		<FramedSection surface="navy">
			<div className="mx-auto flex max-w-4xl flex-col items-center text-center">
				<AccentHeadline
					as="h2"
					size="h2"
					text={data.headline}
					accentPhrase={data.accentPhrase}
					accentTone="gold"
					className="text-white"
				/>
				<p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-ice/85">
					{data.subtitle}
				</p>
				<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
					<PillButton
						href={data.primaryCta.href}
						variant="gold"
						size="lg"
						showArrow
						cursorLabel="Connect ↗"
					>
						{data.primaryCta.label}
					</PillButton>
					<PillButton
						href="/programmes/brilliant-minds-family-hub"
						variant="outline"
						size="lg"
						className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
					>
						Brilliant Minds Hub
					</PillButton>
				</div>
			</div>
		</FramedSection>
	);
}
