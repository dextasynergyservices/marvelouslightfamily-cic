import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { blogPosts } from "@/db/schema/content";
import { blogPostInputSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const posts = await db
			.select()
			.from(blogPosts)
			.orderBy(desc(blogPosts.publishedAt), desc(blogPosts.updatedAt));
		return NextResponse.json({ posts }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load blog stories." }, { status: 500 });
	}
}

export async function POST(request: Request): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = blogPostInputSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid blog post payload." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [conflict] = await db
			.select({ id: blogPosts.id })
			.from(blogPosts)
			.where(eq(blogPosts.slug, input.slug))
			.limit(1);

		if (conflict) {
			return NextResponse.json(
				{ error: `An article with slug "/blog/${input.slug}" already exists.` },
				{ status: 409 },
			);
		}

		const publishedAt =
			input.status === "published"
				? input.publishedAt
					? new Date(input.publishedAt)
					: new Date()
				: input.publishedAt
					? new Date(input.publishedAt)
					: null;

		const [created] = await db
			.insert(blogPosts)
			.values({
				slug: input.slug,
				title: input.title,
				excerpt: input.excerpt,
				sanitizedHtml: sanitizeRichHtml(input.sanitizedHtml),
				coverImageUrl: input.coverImageUrl || null,
				coverImageAlt: input.coverImageAlt || null,
				categoryId: input.categoryId,
				authorName: input.authorName,
				authorRole: input.authorRole,
				authorAvatarUrl: input.authorAvatarUrl || null,
				readingMinutes: input.readingMinutes,
				isFeatured: input.isFeatured,
				status: input.status,
				publishedAt,
				seoTitle: input.seoTitle || input.title,
				seoDescription: input.seoDescription || input.excerpt,
			})
			.returning();

		invalidateCacheTags([CACHE_TAGS.blog, CACHE_TAGS.blogPost(created.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "blog.create",
			entityType: "blog_post",
			entityId: created.id,
			metadata: { slug: created.slug, status: created.status },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ post: created }, { status: 201 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to create blog article." }, { status: 500 });
	}
}
