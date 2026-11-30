import type { z } from "zod";
import { AccentHeadline, FramedSection } from "@/components/design-system";
import { sanitizeRichHtmlCached } from "@/lib/sanitize";
import type { richTextBlockSchema } from "@/lib/validators/sections";

export type RichTextBlockContent = z.infer<typeof richTextBlockSchema>;

/**
 * Framed legal/editorial prose section rendering Admin HTML strictly sanitized
 * via `sanitizeRichHtmlCached()` inside a clean Roveia white card on `#F2F2F2` smoke backdrop.
 */
export async function RichTextBlockSection({ data }: { data: RichTextBlockContent }) {
	const safeHtml = await sanitizeRichHtmlCached(data.sanitizedHtml);

	return (
		<FramedSection surface="smoke">
			<div className="mx-auto max-w-4xl rounded-[24px] bg-white p-7 shadow-2xs sm:p-12 lg:p-14">
				{data.eyebrow ? (
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						{data.eyebrow}
					</p>
				) : null}

				<AccentHeadline
					as="h1"
					size="h2"
					text={data.heading}
					accentPhrase={data.accentPhrase}
					accentTone="teal"
					className="mt-2 font-light text-ink"
				/>

				<div
					className="mt-8 space-y-4 text-base leading-relaxed text-ink-muted [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-brand-navy [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:space-y-2"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: Output strictly sanitized with DOMPurify allowlist
					dangerouslySetInnerHTML={{ __html: safeHtml }}
				/>
			</div>
		</FramedSection>
	);
}
