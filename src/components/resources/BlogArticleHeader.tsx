import { ChevronRight, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AccentHeadline } from "@/components/design-system";
import type { ResolvedBlogPost } from "@/lib/queries/resources";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Europe/London",
});

/**
 * Roveia `/blog/[slug]` subtle square grid-paper header block (`800px` centered column):
 * Breadcrumbs, category pill, `70px` H1, excerpt deck, author avatar/name + date,
 * and a `16:9` rounded cover image frame (ready for Admin uploads).
 */
export function BlogArticleHeader({ post }: { post: ResolvedBlogPost }) {
	const hasImage =
		Boolean(post.coverImageUrl) &&
		(post.coverImageUrl?.startsWith("https://") || post.coverImageUrl?.startsWith("/"));
	const dateLabel = post.publishedAt ? DATE_FORMATTER.format(new Date(post.publishedAt)) : null;

	return (
		<section className="w-full overflow-hidden rounded-b-[28px] bg-[linear-gradient(to_right,rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(180deg,#FFFFFF_0%,#F4FBFD_60%,#E2F5F8_100%)] [background-size:44px_44px,44px_44px,100%_100%] px-5 pt-28 pb-12 sm:rounded-b-[32px] sm:px-8 sm:pt-36 sm:pb-16">
			<div className="mx-auto max-w-[800px]">
				<nav
					aria-label="Breadcrumb"
					className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55 sm:text-sm"
				>
					<Link href="/" className="hover:text-brand-navy">
						Home
					</Link>
					<ChevronRight className="size-3.5" aria-hidden="true" />
					<Link href="/blog" className="hover:text-brand-navy">
						Blog
					</Link>
					<ChevronRight className="size-3.5" aria-hidden="true" />
					<span className="truncate font-medium text-ink">{post.title}</span>
				</nav>

				<div className="mt-6">
					<span className="inline-block rounded-[4px] bg-brand-sky/14 px-2.5 py-1 text-xs font-medium text-brand-navy sm:text-sm">
						{post.categoryName}
					</span>
				</div>

				<AccentHeadline
					as="h1"
					size="display"
					text={post.title}
					accentTone="teal"
					className="mt-5 text-[34px] leading-[1.1] font-normal tracking-[-0.03em] text-ink sm:text-[52px] lg:text-[66px]"
				/>

				<p className="mt-5 text-base leading-[1.5] text-ink/65 sm:text-lg">{post.excerpt}</p>

				<div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-5 text-sm sm:text-base">
					<div className="flex items-center gap-3">
						<span className="flex size-9 items-center justify-center rounded-full bg-white text-xs font-semibold text-brand-navy shadow-2xs">
							ML
						</span>
						<div>
							<p className="font-medium text-ink">{post.authorName}</p>
							<p className="text-xs text-ink/55">{post.authorRole}</p>
						</div>
					</div>
					{dateLabel ? <span className="text-ink/55">{dateLabel}</span> : null}
				</div>

				<div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0] shadow-2xs">
					{hasImage && post.coverImageUrl ? (
						<Image
							src={post.coverImageUrl}
							alt={post.coverImageAlt ?? post.title}
							fill
							preload
							loading="eager"
							sizes="(max-width: 840px) 100vw, 800px"
							className="object-cover"
						/>
					) : (
						<div className="flex size-full flex-col items-center justify-center gap-2 px-6 text-center text-brand-navy/65">
							<span className="flex size-14 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
								<ImageIcon className="size-6" aria-hidden="true" />
							</span>
							<span className="text-xs font-medium">{post.title}</span>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
