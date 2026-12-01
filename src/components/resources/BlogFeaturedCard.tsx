import { ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";
import { SmartMedia } from "@/components/design-system";
import { isRenderableMediaUrl } from "@/lib/media-url";
import type { ResolvedBlogPost } from "@/lib/queries/resources";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Europe/London",
});

/**
 * Roveia `/blog` desktop 58/42 horizontal featured post card with right-edge
 * white feather fade blending seamlessly into the editorial text column.
 */
export function BlogFeaturedCard({ post }: { post: ResolvedBlogPost }) {
	const hasImage = isRenderableMediaUrl(post.coverImageUrl);
	const dateLabel = post.publishedAt ? DATE_FORMATTER.format(new Date(post.publishedAt)) : null;

	return (
		<div className="mx-auto hidden max-w-[1200px] px-4 pb-8 md:block">
			<Link
				href={`/blog/${post.slug}`}
				data-cursor-label="Open ↗"
				className="group flex min-h-[380px] overflow-hidden rounded-[24px] border border-black/10 bg-white shadow-[0_2px_5px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 ease-out hover:border-brand-sky/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
			>
				<div className="relative w-[58%] shrink-0 overflow-hidden bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]">
					{hasImage && post.coverImageUrl ? (
						<SmartMedia
							src={post.coverImageUrl}
							alt={post.coverImageAlt ?? post.title}
							videoMode="card"
							fill
							preload
							loading="eager"
							sizes="700px"
							className="object-cover"
						/>
					) : (
						<div className="flex size-full flex-col justify-between p-10">
							<span className="inline-flex size-12 items-center justify-center rounded-full bg-white text-brand-navy shadow-2xs">
								<BookOpen className="size-6 text-brand-teal" aria-hidden="true" />
							</span>
							<div className="max-w-md space-y-2">
								<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
									Featured Story
								</p>
								<p className="text-2xl font-light text-brand-navy">
									Connect &bull; Create &bull; Learn &bull; Grow &bull; Thrive
								</p>
							</div>
						</div>
					)}

					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-r from-transparent to-white"
					/>
				</div>

				<div className="flex flex-1 flex-col justify-between p-8 lg:p-10">
					<div>
						<span className="inline-block rounded-[4px] bg-brand-sky/14 px-2 py-1 text-xs font-medium text-brand-navy">
							{post.categoryName}
						</span>
						<h2 className="mt-4 text-2xl leading-[1.28] font-normal tracking-[-0.5px] text-ink transition-colors duration-200 group-hover:text-brand-teal">
							{post.title}
						</h2>
						<p className="mt-3 line-clamp-3 text-base leading-[1.5] tracking-[-0.02em] text-ink/45">
							{post.excerpt}
						</p>
					</div>

					<div className="mt-6 flex items-center justify-between gap-4 pt-4 text-sm font-medium">
						<span className="inline-flex items-center gap-1.5 text-ink transition-colors duration-200 group-hover:text-brand-teal">
							<span>Read More</span>
							<ArrowRight className="size-4" aria-hidden="true" />
						</span>
						{dateLabel ? <span className="text-ink/40">{dateLabel}</span> : null}
					</div>
				</div>
			</Link>
		</div>
	);
}
