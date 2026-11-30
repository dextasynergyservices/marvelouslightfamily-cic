import { ShieldCheck } from "lucide-react";

/** Calm sensory accessibility guide displayed on Event and Programme detail pages. */
export function SensoryAccessCard({ notes }: { notes?: string | null }) {
	return (
		<aside className="rounded-[24px] bg-smoke p-6 sm:p-7">
			<div className="flex items-start gap-3">
				<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
					<ShieldCheck className="size-5" aria-hidden="true" />
				</span>
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						Sensory &amp; Access Guide
					</p>
					<h3 className="mt-1 text-lg font-medium text-brand-navy">
						Designed for comfort, regulation &amp; belonging
					</h3>
				</div>
			</div>

			<p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
				{notes ??
					"A quiet regulation space is always available, participation happens at your child's own pace, and no formal SEND diagnosis is ever needed to attend."}
			</p>
		</aside>
	);
}
