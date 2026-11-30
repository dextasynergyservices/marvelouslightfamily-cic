import type { Metadata } from "next";
import { Suspense } from "react";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { BlogFeaturedCard } from "@/components/resources/BlogFeaturedCard";
import { BlogFilterGrid } from "@/components/resources/BlogFilterGrid";
import { ResourceListingHero } from "@/components/resources/ResourceListingHero";
import { resolvePublishedPage } from "@/lib/queries/page-data";
import { resolveBlogListing } from "@/lib/queries/resources";

export async function generateMetadata(): Promise<Metadata> {
	const page = await resolvePublishedPage("blog");
	return {
		title: page?.seoTitle ?? "Blog & Community Stories",
		description: page?.seoDescription ?? undefined,
	};
}

/** Top-level `/blog` listing route matching Roveia's featured card + filter pill grid. */
export default async function BlogListingPage() {
	const { categories, posts } = await resolveBlogListing();
	const featured = posts.find((post) => post.isFeatured) ?? posts[0] ?? null;

	return (
		<div className="bg-smoke">
			<ResourceListingHero
				eyebrow="Resources & Stories"
				headline="Stories, Guides & Family Insights"
				accentPhrase="Family Insights"
				subtitle="Practical sensory strategies, SEND support guidance and community updates from Marvellous Light Family CIC."
			/>

			{featured ? <BlogFeaturedCard post={featured} /> : null}

			<Suspense fallback={<div className="mx-auto min-h-[360px] max-w-[1200px] px-4 pb-16" />}>
				<BlogFilterGrid initialCategories={categories} initialPosts={posts} />
			</Suspense>

			<FinalCtaSection
				data={{
					sectionType: "cta_banner",
					headline: "Would your family like to join Brilliant Minds Family Hub?",
					accentPhrase: "Brilliant Minds",
					subtitle:
						"Weekly Thursdays & Fridays (4:00 PM – 6:00 PM) in Kingstanding—open to children aged 6–12 with no formal diagnosis required.",
					primaryCta: {
						label: "Register Online",
						href: "/programmes/brilliant-minds-family-hub",
					},
				}}
			/>
		</div>
	);
}
