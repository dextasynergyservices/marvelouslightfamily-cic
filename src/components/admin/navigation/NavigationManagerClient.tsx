"use client";

import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import type {
	FooterColumn,
	MegamenuHeaderConfig,
	MegamenuResourceCard,
	NavItem,
} from "@/db/schema/cms";

import { WORK_WITH_US_HREF } from "@/lib/send-vacancy";

export interface NavigationManagerInitialData {
	headerItems: NavItem[];
	ctaLabel: string;
	ctaHref: string;
	servicesHeader: MegamenuHeaderConfig;
	resourcesHeader: MegamenuHeaderConfig;
	resourceCards: MegamenuResourceCard[];
	footerColumns: FooterColumn[];
}

const INPUT_CLASS =
	"h-10 w-full rounded-[10px] border border-ink/15 bg-smoke/60 px-3 text-sm text-ink focus:border-brand-teal focus:bg-white focus:outline-none";

export function NavigationManagerClient({ initial }: { initial: NavigationManagerInitialData }) {
	const router = useRouter();
	const [form, setForm] = useState(initial);
	const [saving, setSaving] = useState(false);

	const vacancyColumn = form.footerColumns.find((column) =>
		column.links.some((link) => link.href === WORK_WITH_US_HREF),
	);
	const vacancyLink = vacancyColumn?.links.find((link) => link.href === WORK_WITH_US_HREF);
	function updateFooterVacancy(
		change: Partial<Pick<FooterColumn["links"][number], "label" | "isVisible">>,
		position?: number,
	) {
		setForm((prev) => ({
			...prev,
			footerColumns: prev.footerColumns.map((column) => {
				const index = column.links.findIndex((link) => link.href === WORK_WITH_US_HREF);
				if (index < 0) return column;
				const links = [...column.links];
				const [link] = links.splice(index, 1);
				links.splice(position ?? index, 0, { ...link, ...change });
				return { ...column, links };
			}),
		}));
	}
	async function handleSave(e: FormEvent) {
		e.preventDefault();
		setSaving(true);
		try {
			const res = await fetch("/api/admin/navigation", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(form),
			});
			const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to save navigation.");
				return;
			}
			toast.success("Navigation & megamenu configuration saved.");
			router.refresh();
		} catch {
			toast.error("Network error while saving navigation.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<form onSubmit={handleSave} className="space-y-6">
			{/* Top Navbar Items & Primary CTA */}
			<section className="space-y-5 rounded-[24px] bg-white p-6 shadow-2xs sm:p-8">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						Floating Navbar
					</p>
					<h2 className="mt-1 text-xl font-normal text-ink">Header Links &amp; Action CTA</h2>
				</div>

				<div className="space-y-3">
					{form.headerItems.map((item, idx) => (
						<div
							key={item.id}
							className="grid grid-cols-1 items-center gap-3 rounded-[16px] bg-smoke/60 p-4 sm:grid-cols-12"
						>
							<div className="sm:col-span-4">
								<input
									type="text"
									aria-label={`Nav item ${idx + 1} label`}
									value={item.label}
									onChange={(e) => {
										const next = [...form.headerItems];
										next[idx] = { ...item, label: e.target.value };
										setForm((prev) => ({ ...prev, headerItems: next }));
									}}
									className={INPUT_CLASS}
								/>
							</div>
							<div className="sm:col-span-5">
								<input
									type="text"
									aria-label={`Nav item ${idx + 1} path`}
									value={item.href}
									onChange={(e) => {
										const next = [...form.headerItems];
										next[idx] = { ...item, href: e.target.value };
										setForm((prev) => ({ ...prev, headerItems: next }));
									}}
									className={INPUT_CLASS}
								/>
							</div>
							<label className="flex items-center gap-2 text-xs font-medium text-ink sm:col-span-3">
								<input
									type="checkbox"
									checked={item.isVisible}
									onChange={(e) => {
										const next = [...form.headerItems];
										next[idx] = { ...item, isVisible: e.target.checked };
										setForm((prev) => ({ ...prev, headerItems: next }));
									}}
									className="size-4 accent-brand-teal"
								/>
								<span>Visible</span>
							</label>
						</div>
					))}
				</div>

				<div className="grid grid-cols-1 gap-4 border-t border-ink/10 pt-5 sm:grid-cols-2">
					<div>
						<label htmlFor="nav-cta-label" className="mb-1 block text-xs font-medium text-ink">
							Primary Navbar CTA Label
						</label>
						<input
							id="nav-cta-label"
							type="text"
							value={form.ctaLabel}
							onChange={(e) => setForm((prev) => ({ ...prev, ctaLabel: e.target.value }))}
							className={INPUT_CLASS}
						/>
					</div>
					<div>
						<label htmlFor="nav-cta-href" className="mb-1 block text-xs font-medium text-ink">
							Primary Navbar CTA Link
						</label>
						<input
							id="nav-cta-href"
							type="text"
							value={form.ctaHref}
							onChange={(e) => setForm((prev) => ({ ...prev, ctaHref: e.target.value }))}
							className={INPUT_CLASS}
						/>
					</div>
				</div>
			</section>

			{/* Megamenus Header Copy */}
			<section className="space-y-5 rounded-[24px] bg-white p-6 shadow-2xs sm:p-8">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						Desktop Megamenus
					</p>
					<h2 className="mt-1 text-xl font-normal text-ink">
						Services &amp; Resources Intro Headers
					</h2>
				</div>

				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div>
						<label htmlFor="srv-mega-eyebrow" className="mb-1 block text-xs font-medium text-ink">
							Services Megamenu Eyebrow
						</label>
						<input
							id="srv-mega-eyebrow"
							type="text"
							value={form.servicesHeader.eyebrow}
							onChange={(e) =>
								setForm((prev) => ({
									...prev,
									servicesHeader: { ...prev.servicesHeader, eyebrow: e.target.value },
								}))
							}
							className={INPUT_CLASS}
						/>
					</div>
					<div>
						<label htmlFor="res-mega-eyebrow" className="mb-1 block text-xs font-medium text-ink">
							Resources Megamenu Eyebrow
						</label>
						<input
							id="res-mega-eyebrow"
							type="text"
							value={form.resourcesHeader.eyebrow}
							onChange={(e) =>
								setForm((prev) => ({
									...prev,
									resourcesHeader: { ...prev.resourcesHeader, eyebrow: e.target.value },
								}))
							}
							className={INPUT_CLASS}
						/>
					</div>
					<div>
						<label htmlFor="srv-mega-sub" className="mb-1 block text-xs font-medium text-ink">
							Services Megamenu Subtitle
						</label>
						<input
							id="srv-mega-sub"
							type="text"
							value={form.servicesHeader.subtitle}
							onChange={(e) =>
								setForm((prev) => ({
									...prev,
									servicesHeader: { ...prev.servicesHeader, subtitle: e.target.value },
								}))
							}
							className={INPUT_CLASS}
						/>
					</div>
					<div>
						<label htmlFor="res-mega-sub" className="mb-1 block text-xs font-medium text-ink">
							Resources Megamenu Subtitle
						</label>
						<input
							id="res-mega-sub"
							type="text"
							value={form.resourcesHeader.subtitle}
							onChange={(e) =>
								setForm((prev) => ({
									...prev,
									resourcesHeader: { ...prev.resourcesHeader, subtitle: e.target.value },
								}))
							}
							className={INPUT_CLASS}
						/>
					</div>
				</div>
			</section>

			{vacancyColumn && vacancyLink && (
				<section className="space-y-4 rounded-[24px] bg-white p-6 shadow-2xs sm:p-8">
					<h2 className="text-xl font-normal text-ink">Work With Us footer link</h2>
					<label className="block text-sm">
						Link text
						<input
							className={INPUT_CLASS}
							value={vacancyLink.label}
							maxLength={60}
							required
							onChange={(e) => updateFooterVacancy({ label: e.target.value })}
						/>
					</label>
					<label className="block text-sm">
						Position in {vacancyColumn.heading}
						<select
							className={INPUT_CLASS}
							value={vacancyColumn.links.indexOf(vacancyLink)}
							onChange={(e) => updateFooterVacancy({}, Number(e.target.value))}
						>
							{vacancyColumn.links.map((link, index) => (
								<option key={link.href} value={index}>
									{index + 1}
								</option>
							))}
						</select>
					</label>
					<label className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							checked={vacancyLink.isVisible !== false}
							onChange={(e) => updateFooterVacancy({ isVisible: e.target.checked })}
						/>
						Show link in footer
					</label>
				</section>
			)}
			<div className="sticky bottom-3 z-20 flex justify-end">
				<div className="rounded-full bg-white/90 p-1.5 shadow-lg ring-1 ring-ink/10 backdrop-blur-md">
					<button
						type="submit"
						disabled={saving}
						className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-teal px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-teal-dark disabled:opacity-60"
					>
						{saving ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>Saving Navigation...</span>
							</>
						) : (
							<>
								<Save className="size-4" aria-hidden="true" />
								<span>Save &amp; Publish Navigation</span>
							</>
						)}
					</button>
				</div>
			</div>
		</form>
	);
}
