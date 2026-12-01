"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SmartMedia } from "@/components/design-system";
import { isRenderableMediaUrl } from "@/lib/media-url";
import type { ResolvedBlogCategory, ResolvedBlogPost } from "@/lib/queries/resources";
import { cn } from "@/lib/utils";
import { LoadMoreBar } from "./LoadMoreBar";

const PAGE_SIZE = 6;

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Europe/London",
});

export interface BlogFilterGridProps {
	initialCategories: ResolvedBlogCategory[];
	initialPosts: ResolvedBlogPost[];
}

/**
 * Roveia-matched `/blog` filter tabs (`border-radius: 16px`, equal-width desktop tabs,
 * scrollable mobile tabs) + 3-column `24px`-rounded card grid powered by TanStack Query.
 */
export function BlogFilterGrid({ initialCategories, initialPosts }: BlogFilterGridProps) {
	const [selectedCategory, setSelectedCategory] = useState<string>("all");
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

	const handleSelectCategory = (slug: string) => {
		setSelectedCategory(slug);
		setVisibleCount(PAGE_SIZE);
	};

	const { data, isFetching } = useQuery({
		queryKey: ["public-blog", selectedCategory],
		queryFn: async () => {
			const query =
				selectedCategory === "all" ? "" : `?category=${encodeURIComponent(selectedCategory)}`;
			const res = await fetch(`/api/public/blog${query}`);
			if (!res.ok) {
				throw new Error("Failed to load blog posts");
			}
			return (await res.json()) as {
				categories: ResolvedBlogCategory[];
				posts: ResolvedBlogPost[];
			};
		},
		initialData:
			selectedCategory === "all"
				? { categories: initialCategories, posts: initialPosts }
				: undefined,
		staleTime: 60_000,
	});

	const categories = data?.categories ?? initialCategories;
	const posts = data?.posts ?? [];
	const visiblePosts = posts.slice(0, visibleCount);

	return (
		<section className="w-full bg-smoke px-4 pb-16 sm:pb-24">
			<div className="mx-auto max-w-[1200px] space-y-8">
				{/* Roveia Category Pill Tabs */}
				<div
					role="tablist"
					aria-label="Filter articles by topic"
					className="flex gap-2.5 overflow-x-auto pb-2 md:overflow-visible md:pb-0"
				>
					<button
						type="button"
						role="tab"
						aria-selected={selectedCategory === "all"}
						onClick={() => handleSelectCategory("all")}
						className={cn(
							"h-[50px] shrink-0 rounded-[16px] border bg-white px-5 text-sm font-medium tracking-[-0.02em] transition-colors duration-200 md:flex-1",
							selectedCategory === "all"
								? "border-brand-teal text-brand-teal"
								: "border-transparent text-ink hover:border-ink/15",
						)}
					>
						All articles
					</button>

					{categories.map((cat) => (
						<button
							key={cat.id}
							type="button"
							role="tab"
							aria-selected={selectedCategory === cat.slug}
							onClick={() => handleSelectCategory(cat.slug)}
							className={cn(
								"h-[50px] shrink-0 rounded-[16px] border bg-white px-5 text-sm font-medium tracking-[-0.02em] transition-colors duration-200 md:flex-1",
								selectedCategory === cat.slug
									? "border-brand-teal text-brand-teal"
									: "border-transparent text-ink hover:border-ink/15",
							)}
						>
							{cat.name}
						</button>
					))}
				</div>

				{/* 3-Column Card Grid */}
				{posts.length === 0 ? (
					<div className="rounded-[24px] bg-white p-12 text-center text-ink-muted">
						{isFetching ? "Loading articles..." : "No published articles in this category yet."}
					</div>
				) : (
					<>
						<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
							{visiblePosts.map((post, index) => {
								const hasImage = isRenderableMediaUrl(post.coverImageUrl);
								const dateLabel = post.publishedAt
									? DATE_FORMATTER.format(new Date(post.publishedAt))
									: null;

								return (
									<Link
										key={post.id}
										href={`/blog/${post.slug}`}
										data-cursor-label="Open ↗"
										className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-black/10 bg-white shadow-[0_2px_5px_-3px_rgba(0,0,0,0.1)] transition-all duration-300 ease-out hover:border-brand-sky/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
									>
										<div>
											<div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#F4FBFD] via-[#E2F5F8] to-[#BDE9F0]">
												{hasImage && post.coverImageUrl ? (
													<SmartMedia
														src={post.coverImageUrl}
														alt={post.coverImageAlt ?? post.title}
														videoMode="card"
														fill
														preload={index === 0}
														loading={index < 3 ? "eager" : undefined}
														sizes="(max-width: 768px) 100vw, 400px"
														className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
													/>
												) : (
													<div className="flex size-full items-center justify-center">
														<span className="flex size-14 items-center justify-center rounded-full bg-white text-brand-teal shadow-2xs">
															<BookOpen className="size-6" aria-hidden="true" />
														</span>
													</div>
												)}
												<div
													aria-hidden="true"
													className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent"
												/>
											</div>

											<div className="px-6 pt-3">
												<span className="inline-block rounded-[4px] bg-brand-sky/14 px-2 py-1 text-xs font-medium text-brand-navy">
													{post.categoryName}
												</span>
												<h3 className="mt-3 text-xl leading-[1.3] font-normal tracking-[-0.4px] text-ink transition-colors duration-200 group-hover:text-brand-teal sm:text-2xl">
													{post.title}
												</h3>
												<p className="mt-2.5 line-clamp-2 text-sm leading-[1.5] text-ink/45 sm:text-base">
													{post.excerpt}
												</p>
											</div>
										</div>

										<div className="mt-6 flex items-center justify-between gap-4 px-6 pb-6 text-sm font-medium">
											<span className="inline-flex items-center gap-1.5 text-ink transition-colors duration-200 group-hover:text-brand-teal">
												<span>Read More</span>
												<ArrowRight className="size-4" aria-hidden="true" />
											</span>
											{dateLabel ? <span className="text-ink/40">{dateLabel}</span> : null}
										</div>
									</Link>
								);
							})}
						</div>
						<LoadMoreBar
							visibleCount={visiblePosts.length}
							totalCount={posts.length}
							itemLabel="articles"
							onLoadMore={() => setVisibleCount((c) => c + PAGE_SIZE)}
						/>
					</>
				)}
			</div>
		</section>
	);
}
