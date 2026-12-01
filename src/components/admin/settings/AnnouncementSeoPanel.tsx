import type { UpdateSiteSettingsInput } from "@/lib/admin/settings";

const INPUT_CLASS =
	"h-10 w-full rounded-[10px] border border-ink/15 bg-smoke/60 px-3 text-sm text-ink focus:border-brand-teal focus:bg-white focus:outline-none";

export function AnnouncementSeoPanel({
	value,
	onChange,
}: {
	value: UpdateSiteSettingsInput;
	onChange: (next: UpdateSiteSettingsInput) => void;
}) {
	return (
		<section className="space-y-6 rounded-[24px] bg-white p-6 shadow-2xs sm:p-8">
			<div>
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Announcement Bar, Motion &amp; SEO Defaults
				</p>
				<h2 className="mt-1 text-xl font-normal text-ink">
					Sitewide Banner, Animation Preferences &amp; Search Metadata
				</h2>
			</div>

			<div className="space-y-4 border-b border-ink/10 pb-6">
				<label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
					<input
						type="checkbox"
						checked={value.announcementBarJson.enabled}
						onChange={(e) =>
							onChange({
								...value,
								announcementBarJson: {
									...value.announcementBarJson,
									enabled: e.target.checked,
								},
							})
						}
						className="size-4 accent-brand-teal"
					/>
					<span>Display Top Announcement Bar Across Public Pages</span>
				</label>

				<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					<div className="md:col-span-2">
						<label htmlFor="ann-text" className="mb-1 block text-xs font-medium text-ink">
							Announcement Text
						</label>
						<input
							id="ann-text"
							type="text"
							value={value.announcementBarJson.text}
							onChange={(e) =>
								onChange({
									...value,
									announcementBarJson: { ...value.announcementBarJson, text: e.target.value },
								})
							}
							className={INPUT_CLASS}
						/>
					</div>

					<div>
						<label htmlFor="ann-bg" className="mb-1 block text-xs font-medium text-ink">
							Banner Color Hex
						</label>
						<input
							id="ann-bg"
							type="text"
							value={value.announcementBarJson.bgColor ?? "#77498a"}
							onChange={(e) =>
								onChange({
									...value,
									announcementBarJson: { ...value.announcementBarJson, bgColor: e.target.value },
								})
							}
							className={`${INPUT_CLASS} font-mono`}
						/>
					</div>

					<div>
						<label htmlFor="ann-cta-label" className="mb-1 block text-xs font-medium text-ink">
							CTA Label
						</label>
						<input
							id="ann-cta-label"
							type="text"
							value={value.announcementBarJson.ctaLabel ?? ""}
							onChange={(e) =>
								onChange({
									...value,
									announcementBarJson: {
										...value.announcementBarJson,
										ctaLabel: e.target.value,
									},
								})
							}
							className={INPUT_CLASS}
						/>
					</div>

					<div className="md:col-span-2">
						<label htmlFor="ann-cta-href" className="mb-1 block text-xs font-medium text-ink">
							CTA Path
						</label>
						<input
							id="ann-cta-href"
							type="text"
							value={value.announcementBarJson.ctaHref ?? ""}
							onChange={(e) =>
								onChange({
									...value,
									announcementBarJson: {
										...value.announcementBarJson,
										ctaHref: e.target.value,
									},
								})
							}
							className={INPUT_CLASS}
						/>
					</div>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 border-b border-ink/10 pb-6 sm:grid-cols-3">
				<label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
					<input
						type="checkbox"
						checked={value.motionDefaultsJson.customCursorEnabled}
						onChange={(e) =>
							onChange({
								...value,
								motionDefaultsJson: {
									...value.motionDefaultsJson,
									customCursorEnabled: e.target.checked,
								},
							})
						}
						className="size-4 accent-brand-teal"
					/>
					<span>Enable Desktop Custom Cursor</span>
				</label>

				<label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
					<input
						type="checkbox"
						checked={value.motionDefaultsJson.smoothScrollEnabled}
						onChange={(e) =>
							onChange({
								...value,
								motionDefaultsJson: {
									...value.motionDefaultsJson,
									smoothScrollEnabled: e.target.checked,
								},
							})
						}
						className="size-4 accent-brand-teal"
					/>
					<span>Enable Lenis Smooth Scrolling</span>
				</label>

				<label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
					<input
						type="checkbox"
						checked={value.motionDefaultsJson.reducedMotionRespect}
						onChange={(e) =>
							onChange({
								...value,
								motionDefaultsJson: {
									...value.motionDefaultsJson,
									reducedMotionRespect: e.target.checked,
								},
							})
						}
						className="size-4 accent-brand-teal"
					/>
					<span>Respect OS Reduced Motion</span>
				</label>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label htmlFor="seo-default-title" className="mb-1 block text-xs font-medium text-ink">
						Default SEO Title
					</label>
					<input
						id="seo-default-title"
						type="text"
						value={value.seoDefaultsJson.defaultTitle}
						onChange={(e) =>
							onChange({
								...value,
								seoDefaultsJson: { ...value.seoDefaultsJson, defaultTitle: e.target.value },
							})
						}
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="seo-template" className="mb-1 block text-xs font-medium text-ink">
						Title Template
					</label>
					<input
						id="seo-template"
						type="text"
						value={value.seoDefaultsJson.titleTemplate}
						onChange={(e) =>
							onChange({
								...value,
								seoDefaultsJson: { ...value.seoDefaultsJson, titleTemplate: e.target.value },
							})
						}
						className={INPUT_CLASS}
					/>
				</div>

				<div className="md:col-span-2">
					<label htmlFor="seo-desc" className="mb-1 block text-xs font-medium text-ink">
						Default Meta Description
					</label>
					<textarea
						id="seo-desc"
						rows={2}
						value={value.seoDefaultsJson.defaultDescription}
						onChange={(e) =>
							onChange({
								...value,
								seoDefaultsJson: {
									...value.seoDefaultsJson,
									defaultDescription: e.target.value,
								},
							})
						}
						className="w-full rounded-[10px] border border-ink/15 bg-smoke/60 p-3 text-sm text-ink focus:border-brand-teal focus:bg-white focus:outline-none"
					/>
				</div>
			</div>
		</section>
	);
}
