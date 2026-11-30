import { AccentHeadline, FramedSection } from "@/components/design-system";

const PALETTE_GROUPS = [
	{
		group: "Core Brand Surfaces",
		swatches: [
			{ name: "Deep Royal Navy", hex: "#002870", token: "bg-brand-navy", textLight: true },
			{ name: "Midnight Navy", hex: "#001845", token: "bg-brand-midnight", textLight: true },
			{ name: "Vibrant Teal", hex: "#008088", token: "bg-brand-teal", textLight: true },
			{ name: "Bright Sky", hex: "#01A0FB", token: "bg-brand-sky", textLight: true },
			{ name: "Ice-Sky", hex: "#D8F0F8", token: "bg-brand-ice", textLight: false },
			{ name: "Ice-Sky Soft", hex: "#F4FBFF", token: "bg-brand-ice-soft", textLight: false },
		],
	},
	{
		group: "Controlled Semantic Accents & Neutrals",
		swatches: [
			{ name: "Brand Gold", hex: "#F8D000", token: "bg-brand-gold", textLight: false },
			{ name: "Brand Magenta", hex: "#E6006B", token: "bg-brand-magenta", textLight: true },
			{ name: "Brand Purple", hex: "#8A208E", token: "bg-brand-purple", textLight: true },
			{ name: "Brand Orange", hex: "#F87000", token: "bg-brand-orange", textLight: true },
			{ name: "Ink Primary", hex: "#101010", token: "bg-ink", textLight: true },
			{ name: "Smoke Neutral", hex: "#F2F2F2", token: "bg-smoke", textLight: false },
		],
	},
] as const;

/** Showcases Marvellous Light Family CIC flyer palette tokens mapped into Tailwind CSS v4. */
export function ColorPaletteShowcase() {
	return (
		<FramedSection surface="white">
			<div className="space-y-8">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						01 &bull; Color System
					</p>
					<AccentHeadline
						as="h2"
						size="h2"
						text="Marvellous Light palette tokens"
						accentPhrase="palette tokens"
						accentTone="teal"
						className="mt-2 text-ink"
					/>
					<p className="mt-2 max-w-2xl text-sm text-ink-muted">
						Every brand color can be adjusted dynamically via Admin CSS custom properties (
						<code>--ml-brand-*</code>) while keeping WCAG AA contrast intact.
					</p>
				</div>

				{PALETTE_GROUPS.map((section) => (
					<div key={section.group} className="space-y-3">
						<h3 className="text-sm font-semibold text-brand-navy">{section.group}</h3>
						<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
							{section.swatches.map((swatch) => (
								<div
									key={swatch.name}
									className="overflow-hidden rounded-[16px] border border-ink/10 bg-white"
								>
									<div
										className={`flex h-20 items-end p-3 text-[11px] font-mono ${swatch.token} ${
											swatch.textLight ? "text-white" : "text-ink"
										}`}
									>
										{swatch.hex}
									</div>
									<div className="p-3">
										<p className="text-xs font-semibold text-ink">{swatch.name}</p>
										<p className="mt-0.5 font-mono text-[11px] text-ink-muted">{swatch.token}</p>
									</div>
								</div>
							))}
						</div>
					</div>
				))}
			</div>
		</FramedSection>
	);
}
