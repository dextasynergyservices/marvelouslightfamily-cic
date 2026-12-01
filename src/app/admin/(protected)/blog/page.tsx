import { asc, desc } from "drizzle-orm";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogManagerClient } from "@/components/admin/blog/BlogManagerClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { blogCategories, blogPosts } from "@/db/schema/content";
import AdminProtectedLoading from "../loading";

export const metadata: Metadata = {
	title: "Blog Stories CMS | Admin",
};

async function AdminBlogContent() {
	const [posts, categories] = hasLiveDatabaseUrl()
		? await Promise.all([
				db.select().from(blogPosts).orderBy(desc(blogPosts.publishedAt), desc(blogPosts.updatedAt)),
				db
					.select()
					.from(blogCategories)
					.orderBy(asc(blogCategories.sortOrder), asc(blogCategories.name)),
			])
		: [[], []];

	return <BlogManagerClient initialPosts={posts} initialCategories={categories} />;
}

export default function AdminBlogPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminBlogContent />
		</Suspense>
	);
}
