import { AccentHeadline, FramedSection } from "@/components/design-system";

const PALETTE_GROUPS = [
	{
		group: "Official Marvellous Light Brand Palette",
		swatches: [
			{ name: "Brand Teal", hex: "#13A5B8", token: "bg-brand-teal", textLight: true },
			{ name: "Brand Coral Rose", hex: "#E65376", token: "bg-brand-magenta", textLight: true },
			{ name: "Primary Black", hex: "#000000", token: "bg-ink", textLight: true },
			{ name: "Brand Plum", hex: "#77498A", token: "bg-brand-navy", textLight: true },
			{ name: "Brand Amber Gold", hex: "#EE9F0B", token: "bg-brand-gold", textLight: false },
		],
	},
	{
		group: "Harmonized Tints & Editorial Surfaces",
		swatches: [
			{ name: "Deep Plum", hex: "#4E2D5C", token: "bg-brand-midnight", textLight: true },
			{ name: "Teal Tint", hex: "#E2F5F8", token: "bg-brand-ice", textLight: false },
			{ name: "Teal Whisper", hex: "#F4FBFD", token: "bg-brand-ice-soft", textLight: false },
			{ name: "Smoke Neutral", hex: "#F2F2F2", token: "bg-smoke", textLight: false },
			{ name: "Pure Canvas", hex: "#FFFFFF", token: "bg-white", textLight: false },
		],
	},
] as const;

/** Showcases the official 5-color Marvellous Light Family CIC palette tokens mapped into Tailwind CSS v4. */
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
						Every brand color is anchored to our official `#13A5B8`, `#E65376`, `#000000`,
						`#77498A`, and `#EE9F0B` palette and can be tuned in Admin via CSS custom properties (
						<code>--ml-brand-*</code>).
					</p>
				</div>

				{PALETTE_GROUPS.map((section) => (
					<div key={section.group} className="space-y-3">
						<h3 className="text-sm font-semibold text-brand-navy">{section.group}</h3>
						<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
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
