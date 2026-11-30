import type { z } from "zod";
import { AccentHeadline, FramedSection } from "@/components/design-system";
import type { faithFoundationSchema } from "@/lib/validators/sections";
import { AboutReveal } from "./AboutReveal";

export type FaithFoundationContent = z.infer<typeof faithFoundationSchema>;

/** Clean editorial pure-white section presenting 1 Peter 2:9 inspiration alongside universal inclusivity. */
export function FaithFoundationSection({ data }: { data: FaithFoundationContent }) {
	return (
		<FramedSection surface="white">
			<AboutReveal>
				<div data-reveal className="mx-auto max-w-3xl space-y-6 text-center">
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						{data.eyebrow}
					</p>

					<AccentHeadline
						as="h2"
						size="h2"
						text={data.heading}
						accentPhrase="Inspiration"
						accentTone="teal"
						className="font-light text-ink"
					/>

					<p className="text-lg font-normal text-brand-navy sm:text-xl">
						{data.scriptureReference}
					</p>

					<p className="mx-auto max-w-2xl text-base leading-relaxed text-ink/70">{data.body}</p>

					<div className="mx-auto max-w-2xl rounded-[20px] bg-smoke p-6 text-sm leading-relaxed text-ink/80 sm:p-7 sm:text-base">
						{data.inclusivityNote}
					</div>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
