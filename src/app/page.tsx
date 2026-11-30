import { Sparkles } from "lucide-react";

export default function HomePage() {
	return (
		<main className="framed-canvas flex min-h-screen flex-col">
			<section className="flex flex-1 flex-col items-center justify-center rounded-[24px] bg-gradient-to-b from-brand-ice-soft via-brand-ice/75 to-brand-ice px-6 py-16 text-center md:px-12">
				<div className="mb-6 inline-flex items-center gap-2 rounded-full bg-brand-gold px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-navy uppercase shadow-xs">
					<Sparkles className="size-3.5" aria-hidden="true" />
					<span>Brilliant Minds Family Hub • Now Open Weekly</span>
				</div>

				<h1 className="max-w-4xl text-[35px] font-normal leading-[1.1] tracking-[-2px] text-ink md:text-[44px] lg:text-[70px]">
					Creating spaces where <span className="text-brand-teal">every child</span> is valued,
					supported and able to thrive
				</h1>

				<p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted md:text-lg">
					Marvellous Light Family CIC • Connect • Create • Learn • Grow • Thrive
				</p>

				<div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-brand-navy/80">
					<span className="rounded-[8px] border border-brand-navy/15 bg-white/80 px-3 py-1.5">
						Thursdays &amp; Fridays • 4:00 PM – 6:00 PM
					</span>
					<span className="rounded-[8px] border border-brand-navy/15 bg-white/80 px-3 py-1.5">
						Ages 6–12 • No Formal Diagnosis Needed
					</span>
					<span className="rounded-[8px] border border-brand-navy/15 bg-white/80 px-3 py-1.5">
						Supported by The National Lottery Community Fund
					</span>
				</div>
			</section>
		</main>
	);
}
