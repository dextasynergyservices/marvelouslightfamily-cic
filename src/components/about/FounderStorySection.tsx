import type { z } from "zod";
import { FramedSection, SmartMedia } from "@/components/design-system";
import { isRenderableMediaUrl, isVideoMediaUrl } from "@/lib/media-url";
import type { founderStorySchema } from "@/lib/validators/sections";
import { AboutReveal } from "./AboutReveal";

export type FounderStoryContent = z.infer<typeof founderStorySchema>;

/**
 * Roveia-matched asymmetric 2-card "About the Founder" Bento on `#F2F2F2`:
 * editorial narrative card left (`7 cols`), high-contrast monochrome portrait
 * over soft sky/navy wash with bottom metadata bar right (`5 cols`).
 */
export function FounderStorySection({ data }: { data: FounderStoryContent }) {
	return (
		<FramedSection surface="smoke">
			<AboutReveal>
				<h2
					data-reveal
					className="mb-10 text-center text-[32px] leading-[1.18] font-normal tracking-[-0.02em] text-ink sm:mb-14 sm:text-[44px] lg:text-[56px]"
				>
					{data.heading}
				</h2>

				<div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 lg:grid-cols-12">
					<article
						data-reveal
						className="flex flex-col justify-center space-y-8 rounded-[24px] bg-white p-7 sm:p-10 lg:col-span-7 lg:p-12"
					>
						{data.storyBlocks.map((block) => (
							<div key={block.heading} className="space-y-4">
								<h3 className="text-[19px] leading-[1.4] font-normal tracking-[-0.02em] text-ink sm:text-[20px]">
									{block.heading}
								</h3>
								<div className="space-y-4">
									{block.paragraphs.map((paragraph) => (
										<p
											key={paragraph}
											className="text-[17px] leading-[1.5] font-normal tracking-[-0.015em] text-ink/60 sm:text-[19px]"
										>
											{paragraph}
										</p>
									))}
								</div>
							</div>
						))}
					</article>

					<article
						data-reveal
						className="flex flex-col justify-between rounded-[24px] bg-white p-5 sm:p-6 lg:col-span-5"
					>
						<div className="relative aspect-[1/1.05] w-full overflow-hidden rounded-[18px] bg-smoke">
							{isRenderableMediaUrl(data.portraitUrl) ? (
								<SmartMedia
									src={data.portraitUrl}
									alt={data.portraitAlt || data.founderName}
									videoMode="ambient"
									fill
									sizes="(max-width: 1024px) 100vw, 480px"
									className={
										isVideoMediaUrl(data.portraitUrl)
											? "object-cover object-top"
											: "object-cover object-top grayscale contrast-[1.05]"
									}
								/>
							) : (
								<div className="size-full bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]" />
							)}
						</div>

						<div className="mt-5 flex flex-wrap items-end justify-between gap-4 px-1">
							<div>
								<h3 className="text-[22px] leading-[1.35] font-normal text-ink sm:text-[24px]">
									{data.founderName}
								</h3>
								<p className="text-sm font-normal text-ink/60 sm:text-base">{data.founderRole}</p>
							</div>

							<div className="text-right">
								<p className="text-xs font-normal text-ink/60">{data.credentialsLabel}</p>
								<div className="mt-2 flex flex-wrap justify-end gap-1.5">
									{data.credentials.map((cred) => (
										<span
											key={cred}
											className="inline-flex items-center rounded-full bg-smoke px-3 py-1 text-xs font-medium text-ink/80"
										>
											{cred}
										</span>
									))}
								</div>
							</div>
						</div>
					</article>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
