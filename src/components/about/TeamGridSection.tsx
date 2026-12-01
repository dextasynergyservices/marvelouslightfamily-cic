import type { z } from "zod";
import { AccentHeadline, FramedSection, SmartMedia } from "@/components/design-system";
import { isRenderableMediaUrl, isVideoMediaUrl } from "@/lib/media-url";
import type { teamGridSchema } from "@/lib/validators/sections";
import { AboutReveal } from "./AboutReveal";

export type TeamGridContent = z.infer<typeof teamGridSchema>;

function getInitials(name: string): string {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");
}

/**
 * Roveia-matched borderless team showcase ("People, not just a pipeline") sitting
 * directly on `#F2F2F2` with circular sky-washed monochrome portraits.
 */
export function TeamGridSection({ data }: { data: TeamGridContent }) {
	return (
		<FramedSection surface="smoke">
			<AboutReveal>
				<div className="space-y-12 sm:space-y-16">
					<div data-reveal className="mx-auto max-w-[780px] text-center">
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							{data.eyebrow}
						</p>
						<AccentHeadline
							as="h2"
							size="h2"
							text={data.heading}
							accentTone="teal"
							className="mt-3 font-normal text-ink lg:text-[56px] lg:leading-[1.18] lg:tracking-[-0.02em]"
						/>
						{data.subtitle ? (
							<p className="mx-auto mt-4 max-w-[720px] text-sm leading-relaxed text-ink/65 sm:text-base">
								{data.subtitle}
							</p>
						) : null}
					</div>

					<div className="mx-auto grid max-w-[1160px] grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-10 sm:gap-y-14 lg:grid-cols-4">
						{data.members.map((member) => {
							const hasImage = isRenderableMediaUrl(member.imageUrl);

							return (
								<article
									key={member.name}
									data-reveal
									className="flex flex-col items-center text-center"
								>
									{hasImage && member.imageUrl ? (
										<div className="relative size-28 overflow-hidden rounded-full bg-smoke sm:size-36">
											<SmartMedia
												src={member.imageUrl}
												alt={member.name}
												videoMode="card"
												fill
												sizes="144px"
												className={
													isVideoMediaUrl(member.imageUrl)
														? "object-cover object-top"
														: "object-cover object-top grayscale contrast-[1.05]"
												}
											/>
										</div>
									) : (
										<span
											aria-hidden="true"
											className="flex size-28 items-center justify-center rounded-full bg-gradient-to-br from-brand-navy to-brand-midnight text-2xl font-normal text-brand-gold ring-4 ring-white sm:size-36"
										>
											{getInitials(member.name)}
										</span>
									)}

									<h3 className="mt-5 text-[18px] leading-[1.3] font-normal text-ink sm:text-[20px]">
										{member.name}
									</h3>
									<p className="mt-1 text-sm font-normal text-ink/60 sm:text-base">{member.role}</p>
								</article>
							);
						})}
					</div>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
