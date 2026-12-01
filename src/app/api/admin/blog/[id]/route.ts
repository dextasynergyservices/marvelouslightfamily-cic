import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { blogPosts } from "@/db/schema/content";
import { blogPostInputSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

interface RouteContext {
	params: Promise<{ id: string }>;
}

export async function PUT(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		const [existing] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
		if (!existing) {
			return NextResponse.json({ error: "Article not found." }, { status: 404 });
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
			.where(and(eq(blogPosts.slug, input.slug), ne(blogPosts.id, id)))
			.limit(1);

		if (conflict) {
			return NextResponse.json(
				{ error: `Another article already uses slug "${input.slug}".` },
				{ status: 409 },
			);
		}

		const publishedAt =
			input.status === "published"
				? input.publishedAt
					? new Date(input.publishedAt)
					: (existing.publishedAt ?? new Date())
				: input.publishedAt
					? new Date(input.publishedAt)
					: null;

		const [updated] = await db
			.update(blogPosts)
			.set({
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
			.where(eq(blogPosts.id, id))
			.returning();

		invalidateCacheTags([
			CACHE_TAGS.blog,
			CACHE_TAGS.blogPost(existing.slug),
			CACHE_TAGS.blogPost(updated.slug),
		]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "blog.update",
			entityType: "blog_post",
			entityId: updated.id,
			metadata: { slug: updated.slug, status: updated.status },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ post: updated }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to update blog article." }, { status: 500 });
	}
}

export async function DELETE(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		const [deleted] = await db.delete(blogPosts).where(eq(blogPosts.id, id)).returning();
		if (!deleted) {
			return NextResponse.json({ error: "Article not found." }, { status: 404 });
		}

		invalidateCacheTags([CACHE_TAGS.blog, CACHE_TAGS.blogPost(deleted.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "blog.delete",
			entityType: "blog_post",
			entityId: id,
			metadata: { slug: deleted.slug },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete blog article." }, { status: 500 });
	}
}
