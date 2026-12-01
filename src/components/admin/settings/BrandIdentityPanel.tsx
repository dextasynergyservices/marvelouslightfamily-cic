import { Image as ImageIcon, Trash2 } from "lucide-react";
import type { UpdateSiteSettingsInput } from "@/lib/admin/settings";

export interface BrandIdentityPanelProps {
	value: UpdateSiteSettingsInput;
	onChange: (next: UpdateSiteSettingsInput) => void;
	onPickLogo: () => void;
	onPickFavicon: () => void;
}

const INPUT_CLASS =
	"h-10 w-full rounded-[10px] border border-ink/15 bg-smoke/60 px-3 text-sm text-ink focus:border-brand-teal focus:bg-white focus:outline-none";

export function BrandIdentityPanel({
	value,
	onChange,
	onPickLogo,
	onPickFavicon,
}: BrandIdentityPanelProps) {
	return (
		<section className="space-y-5 rounded-[24px] bg-white p-6 shadow-2xs sm:p-8">
			<div>
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Brand &amp; Contact Identity
				</p>
				<h2 className="mt-1 text-xl font-normal text-ink">
					Organisation Details, Logos &amp; Kingstanding Venue
				</h2>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label htmlFor="set-site-name" className="mb-1 block text-xs font-medium text-ink">
						Site Name *
					</label>
					<input
						id="set-site-name"
						type="text"
						value={value.siteName}
						onChange={(e) => onChange({ ...value, siteName: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="set-tagline" className="mb-1 block text-xs font-medium text-ink">
						Tagline *
					</label>
					<input
						id="set-tagline"
						type="text"
						value={value.tagline}
						onChange={(e) => onChange({ ...value, tagline: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="set-phone" className="mb-1 block text-xs font-medium text-ink">
						Contact Phone *
					</label>
					<input
						id="set-phone"
						type="text"
						value={value.contactPhone}
						onChange={(e) => onChange({ ...value, contactPhone: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="set-email" className="mb-1 block text-xs font-medium text-ink">
						Contact Email *
					</label>
					<input
						id="set-email"
						type="email"
						value={value.contactEmail}
						onChange={(e) => onChange({ ...value, contactEmail: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="set-venue-name" className="mb-1 block text-xs font-medium text-ink">
						Venue Name *
					</label>
					<input
						id="set-venue-name"
						type="text"
						value={value.venueName}
						onChange={(e) => onChange({ ...value, venueName: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="set-opening" className="mb-1 block text-xs font-medium text-ink">
						Opening Hours Label *
					</label>
					<input
						id="set-opening"
						type="text"
						value={value.openingHours}
						onChange={(e) => onChange({ ...value, openingHours: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div className="md:col-span-2">
					<label htmlFor="set-venue-address" className="mb-1 block text-xs font-medium text-ink">
						Venue Address *
					</label>
					<input
						id="set-venue-address"
						type="text"
						value={value.venueAddress}
						onChange={(e) => onChange({ ...value, venueAddress: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div className="md:col-span-2">
					<label htmlFor="set-lottery" className="mb-1 block text-xs font-medium text-ink">
						Funder Attribution Line *
					</label>
					<input
						id="set-lottery"
						type="text"
						value={value.lotteryAttributionText}
						onChange={(e) => onChange({ ...value, lotteryAttributionText: e.target.value })}
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="set-logo-url" className="mb-1 block text-xs font-medium text-ink">
						Logo URL
					</label>
					<div className="flex gap-2">
						<input
							id="set-logo-url"
							type="text"
							value={value.logoUrl ?? ""}
							onChange={(e) => onChange({ ...value, logoUrl: e.target.value || null })}
							className={INPUT_CLASS}
						/>
						<button
							type="button"
							onClick={onPickLogo}
							className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-ink/15 px-3 text-xs font-medium text-ink hover:bg-smoke"
						>
							<ImageIcon className="size-3.5" aria-hidden="true" />
							<span>Pick</span>
						</button>
						{value.logoUrl ? (
							<button
								type="button"
								onClick={() => onChange({ ...value, logoUrl: null })}
								aria-label="Clear Logo URL"
								className="inline-flex shrink-0 items-center gap-1 rounded-[10px] border border-brand-coral/35 bg-white px-2.5 text-xs font-medium text-brand-coral hover:bg-brand-coral/10"
							>
								<Trash2 className="size-3.5" aria-hidden="true" />
							</button>
						) : null}
					</div>
				</div>

				<div>
					<label htmlFor="set-favicon-url" className="mb-1 block text-xs font-medium text-ink">
						Favicon URL
					</label>
					<div className="flex gap-2">
						<input
							id="set-favicon-url"
							type="text"
							value={value.faviconUrl ?? ""}
							onChange={(e) => onChange({ ...value, faviconUrl: e.target.value || null })}
							className={INPUT_CLASS}
						/>
						<button
							type="button"
							onClick={onPickFavicon}
							className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-ink/15 px-3 text-xs font-medium text-ink hover:bg-smoke"
						>
							<ImageIcon className="size-3.5" aria-hidden="true" />
							<span>Pick</span>
						</button>
						{value.faviconUrl ? (
							<button
								type="button"
								onClick={() => onChange({ ...value, faviconUrl: null })}
								aria-label="Clear Favicon URL"
								className="inline-flex shrink-0 items-center gap-1 rounded-[10px] border border-brand-coral/35 bg-white px-2.5 text-xs font-medium text-brand-coral hover:bg-brand-coral/10"
							>
								<Trash2 className="size-3.5" aria-hidden="true" />
							</button>
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}
