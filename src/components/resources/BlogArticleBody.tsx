import Link from "next/link";
import { sanitizeRichHtmlCached } from "@/lib/sanitize";

/**
 * Roveia `/blog/[slug]` centered `800px` pure-white editorial article body
 * rendering strictly DOMPurify-sanitized HTML from CMS TipTap storage.
 */
export async function BlogArticleBody({ html }: { html: string }) {
	const safeHtml = await sanitizeRichHtmlCached(html);

	return (
		<article className="bg-white px-5 py-12 sm:px-8 sm:py-16">
			<div className="mx-auto max-w-[800px]">
				<div
					className="space-y-5 text-base leading-[1.65] font-normal tracking-[-0.015em] text-ink/70 [&_a]:text-brand-teal [&_a]:underline [&_em]:text-brand-navy [&_h2]:mt-10 [&_h2]:text-3xl [&_h2]:font-normal [&_h2]:tracking-[-0.02em] [&_h2]:text-ink sm:[&_h2]:text-4xl [&_h3]:mt-8 [&_h3]:text-2xl [&_h3]:font-normal [&_h3]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:space-y-2"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: Output strictly sanitized with DOMPurify allowlist
					dangerouslySetInnerHTML={{ __html: safeHtml }}
				/>

				<div className="mt-12 border-t border-ink/10 pt-8">
					<Link
						href="/blog"
						className="inline-flex items-center gap-2 text-sm font-medium text-brand-navy transition-colors hover:text-brand-teal"
					>
						<span aria-hidden="true">&larr;</span>
						<span>Back to all stories &amp; guides</span>
					</Link>
				</div>
			</div>
		</article>
	);
}
