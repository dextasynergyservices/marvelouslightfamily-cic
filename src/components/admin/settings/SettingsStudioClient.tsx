"use client";

import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { CloudinaryPickerModal } from "@/components/admin/CloudinaryPickerModal";
import type { UpdateSiteSettingsInput } from "@/lib/admin/settings";
import { AnnouncementSeoPanel } from "./AnnouncementSeoPanel";
import { BrandIdentityPanel } from "./BrandIdentityPanel";
import { ThemeStudioPanel } from "./ThemeStudioPanel";

export function SettingsStudioClient({ initial }: { initial: UpdateSiteSettingsInput }) {
	const router = useRouter();
	const [form, setForm] = useState<UpdateSiteSettingsInput>(initial);
	const [saving, setSaving] = useState(false);
	const [pickerTarget, setPickerTarget] = useState<"logoUrl" | "faviconUrl" | null>(null);

	async function handleSave(e: FormEvent) {
		e.preventDefault();
		setSaving(true);
		try {
			const res = await fetch("/api/admin/settings", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(form),
			});
			const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
			if (!res.ok || !json?.ok) {
				toast.error(json?.error ?? "Unable to save settings.");
				return;
			}
			toast.success("Site settings published cleanly.");
			router.refresh();
		} catch {
			toast.error("Network error saving settings.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<form onSubmit={handleSave} className="space-y-6">
			<BrandIdentityPanel
				value={form}
				onChange={setForm}
				onPickLogo={() => setPickerTarget("logoUrl")}
				onPickFavicon={() => setPickerTarget("faviconUrl")}
			/>

			<ThemeStudioPanel
				tokens={form.themeTokensJson}
				onChange={(themeTokensJson) => setForm((prev) => ({ ...prev, themeTokensJson }))}
			/>

			<AnnouncementSeoPanel value={form} onChange={setForm} />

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
								<span>Publishing Changes...</span>
							</>
						) : (
							<>
								<Save className="size-4" aria-hidden="true" />
								<span>Save &amp; Publish Settings</span>
							</>
						)}
					</button>
				</div>
			</div>

			<CloudinaryPickerModal
				open={pickerTarget !== null}
				defaultFolder="mlfcic/partners"
				onClose={() => setPickerTarget(null)}
				onSelect={(asset) => {
					if (pickerTarget === "logoUrl") {
						setForm((prev) => ({
							...prev,
							logoUrl: asset.secureUrl,
							logoAlt: asset.altText || prev.logoAlt,
						}));
					} else if (pickerTarget === "faviconUrl") {
						setForm((prev) => ({ ...prev, faviconUrl: asset.secureUrl }));
					}
				}}
			/>
		</form>
	);
}
