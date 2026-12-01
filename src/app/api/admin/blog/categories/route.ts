import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { blogCategories, blogPosts } from "@/db/schema/content";
import { blogCategorySchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const categories = await db
			.select()
			.from(blogCategories)
			.orderBy(asc(blogCategories.sortOrder), asc(blogCategories.name));
		return NextResponse.json({ categories }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load categories." }, { status: 500 });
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

		const parsed = blogCategorySchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid category payload." },
				{ status: 400 },
			);
		}

		const [conflict] = await db
			.select({ id: blogCategories.id })
			.from(blogCategories)
			.where(eq(blogCategories.slug, parsed.data.slug))
			.limit(1);

		if (conflict) {
			return NextResponse.json(
				{ error: `Category slug "${parsed.data.slug}" already exists.` },
				{ status: 409 },
			);
		}

		const [category] = await db.insert(blogCategories).values(parsed.data).returning();
		invalidateCacheTags([CACHE_TAGS.blog]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "blog_category.create",
			entityType: "blog_category",
			entityId: category.id,
			metadata: { slug: category.slug },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ category }, { status: 201 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to create blog category." }, { status: 500 });
	}
}

export async function DELETE(request: Request): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { searchParams } = new URL(request.url);
		const id = searchParams.get("id")?.trim();
		if (!id) {
			return NextResponse.json({ error: "Category id is required." }, { status: 400 });
		}

		const [inUse] = await db
			.select({ id: blogPosts.id })
			.from(blogPosts)
			.where(eq(blogPosts.categoryId, id))
			.limit(1);
		if (inUse) {
			return NextResponse.json(
				{ error: "Reassign articles in this category before deleting it." },
				{ status: 409 },
			);
		}

		const [deleted] = await db.delete(blogCategories).where(eq(blogCategories.id, id)).returning();
		if (!deleted) {
			return NextResponse.json({ error: "Category not found." }, { status: 404 });
		}

		invalidateCacheTags([CACHE_TAGS.blog]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "blog_category.delete",
			entityType: "blog_category",
			entityId: id,
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete blog category." }, { status: 500 });
	}
}
