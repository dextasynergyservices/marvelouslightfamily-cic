import type { ThemeTokens } from "@/db/schema/cms";
import { getContrastRatio, getWcagBadge } from "@/lib/admin/contrast";
import { cn } from "@/lib/utils";

const SWATCH_FIELDS: {
	key: keyof ThemeTokens;
	label: string;
	contrastAgainst: string;
	contrastHint: string;
}[] = [
	{
		key: "brandTeal",
		label: "Primary Teal",
		contrastAgainst: "#ffffff",
		contrastHint: "vs White text",
	},
	{
		key: "brandNavy",
		label: "Brand Plum / Accent Dark",
		contrastAgainst: "#ffffff",
		contrastHint: "vs White text",
	},
	{
		key: "brandGold",
		label: "Amber Gold",
		contrastAgainst: "#000000",
		contrastHint: "vs Black text",
	},
	{
		key: "brandMidnight",
		label: "Deep Plum Surface",
		contrastAgainst: "#ffffff",
		contrastHint: "vs White text",
	},
	{
		key: "brandSky",
		label: "Secondary Accent",
		contrastAgainst: "#ffffff",
		contrastHint: "vs White text",
	},
	{
		key: "brandIce",
		label: "Soft Tint",
		contrastAgainst: "#000000",
		contrastHint: "vs Black text",
	},
];

export function ThemeStudioPanel({
	tokens,
	onChange,
}: {
	tokens: ThemeTokens;
	onChange: (next: ThemeTokens) => void;
}) {
	return (
		<section className="space-y-6 rounded-[24px] bg-white p-6 shadow-2xs sm:p-8">
			<div>
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Live Theme Studio
				</p>
				<h2 className="mt-1 text-xl font-normal text-ink">
					Brand Colors &amp; WCAG AA Contrast Preview
				</h2>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{SWATCH_FIELDS.map((field) => {
					const hex = tokens[field.key];
					const ratio = getContrastRatio(hex, field.contrastAgainst);
					const badge = getWcagBadge(ratio);

					return (
						<div key={field.key} className="rounded-[18px] border border-ink/10 bg-smoke/50 p-4">
							<div className="flex items-center justify-between gap-2">
								<label htmlFor={`color-${field.key}`} className="text-xs font-semibold text-ink">
									{field.label}
								</label>
								<span
									className={cn(
										"rounded-full px-2 py-0.5 text-[10px] font-semibold",
										badge.passing
											? "bg-brand-ice text-brand-teal-dark"
											: "bg-brand-magenta/15 text-brand-magenta",
									)}
								>
									{badge.label} ({ratio}:1)
								</span>
							</div>

							<div className="mt-3 flex items-center gap-2.5">
								<input
									id={`color-${field.key}`}
									type="color"
									value={hex}
									onChange={(e) => onChange({ ...tokens, [field.key]: e.target.value })}
									className="h-10 w-12 cursor-pointer rounded-[8px] border border-ink/15 bg-white p-0.5"
								/>
								<input
									type="text"
									value={hex}
									onChange={(e) => onChange({ ...tokens, [field.key]: e.target.value })}
									aria-label={`${field.label} hex`}
									className="h-10 flex-1 rounded-[10px] border border-ink/15 bg-white px-3 font-mono text-xs text-ink"
								/>
							</div>
							<p className="mt-2 text-[11px] text-ink-muted">
								Contrast checked {field.contrastHint}
							</p>
						</div>
					);
				})}
			</div>

			{/* Live Pill & Card Preview */}
			<div className="flex flex-wrap items-center gap-4 rounded-[20px] border border-ink/10 bg-smoke/70 p-5">
				<span
					style={{ backgroundColor: tokens.brandTeal }}
					className="rounded-full px-5 py-2.5 text-xs font-semibold text-white"
				>
					Primary CTA Preview
				</span>
				<span
					style={{ backgroundColor: tokens.brandNavy }}
					className="rounded-full px-5 py-2.5 text-xs font-semibold text-white"
				>
					Authority Banner Preview
				</span>
				<span
					style={{ backgroundColor: tokens.brandGold, color: "#000000" }}
					className="rounded-full px-5 py-2.5 text-xs font-semibold"
				>
					Gold Badge Preview
				</span>
			</div>
		</section>
	);
}
