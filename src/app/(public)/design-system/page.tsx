import type { Metadata } from "next";
import { AccentHeadline, PillButton } from "@/components/design-system";
import { ButtonsAndPillsShowcase } from "@/components/design-system-page/ButtonsAndPillsShowcase";
import { ColorPaletteShowcase } from "@/components/design-system-page/ColorPaletteShowcase";
import { SurfacesShowcase } from "@/components/design-system-page/SurfacesShowcase";
import { TypographyShowcase } from "@/components/design-system-page/TypographyShowcase";

export const metadata: Metadata = {
	title: "Design System",
	description:
		"Live component library, Roveia framed surfaces, color palette, typography scale, and SEND-friendly Calm Mode primitives for Marvellous Light Family CIC.",
};

/** Live Design System route (`/design-system`) composed cleanly from modular showcase sections. */
export default function DesignSystemPage() {
	return (
		<div className="space-y-2 pb-6">
			<section className="px-3 pt-3 sm:px-4 sm:pt-4">
				<div className="w-full rounded-[24px] bg-gradient-to-b from-white via-[#eef7fd] to-[#d8f0f8] px-5 pt-28 pb-12 text-center sm:px-8 sm:pt-32 sm:pb-14 lg:px-14">
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						UI Kit &amp; Brand Reference
					</p>
					<AccentHeadline
						as="h1"
						size="display"
						text="Marvellous Light Design System"
						accentPhrase="Design System"
						accentTone="teal"
						className="mx-auto mt-3 max-w-4xl text-ink"
					/>
					<p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
						Modular primitives pairing Roveia&apos;s framed `24px` geometry and `Manrope` type
						system with Marvellous Light Family CIC&apos;s Navy, Teal, Sky, and Gold palette.
					</p>
					<div className="mt-6 flex flex-wrap justify-center gap-3">
						<PillButton href="/" variant="primary" size="md" showArrow>
							View Live Home Hero
						</PillButton>
						<PillButton href="/services" variant="outline" size="md">
							Explore Services
						</PillButton>
					</div>
				</div>
			</section>

			<ColorPaletteShowcase />
			<TypographyShowcase />
			<ButtonsAndPillsShowcase />
			<SurfacesShowcase />
		</div>
	);
}
