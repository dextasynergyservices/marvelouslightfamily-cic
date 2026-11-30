import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { BlogArticleBody } from "@/components/resources/BlogArticleBody";
import { BlogArticleHeader } from "@/components/resources/BlogArticleHeader";
import { resolveBlogListing, resolveBlogPostBySlug } from "@/lib/queries/resources";

export async function generateStaticParams() {
	const { posts } = await resolveBlogListing();
	return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const post = await resolveBlogPostBySlug(slug);
	if (!post) {
		return { title: "Article Not Found" };
	}

	return {
		title: post.seoTitle ?? post.title,
		description: post.seoDescription ?? post.excerpt,
	};
}

async function BlogArticleContent({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = await resolveBlogPostBySlug(slug);
	if (!post) {
		notFound();
	}

	return (
		<div className="bg-white">
			<BlogArticleHeader post={post} />
			<BlogArticleBody html={post.sanitizedHtml} />
			<FinalCtaSection
				data={{
					sectionType: "cta_banner",
					headline: "Together, we can create a community where every child thrives",
					accentPhrase: "every child",
					subtitle:
						"Join Brilliant Minds Family Hub, book an upcoming workshop or connect with our team.",
					primaryCta: { label: "Get in Touch", href: "/contact" },
				}}
			/>
		</div>
	);
}

/** Dynamic blog article route (`/blog/[slug]`) wrapped in `<Suspense>` for instant navigation. */
export default function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
	return (
		<Suspense fallback={<div className="min-h-[70vh] bg-white pt-32" />}>
			<BlogArticleContent params={params} />
		</Suspense>
	);
}
