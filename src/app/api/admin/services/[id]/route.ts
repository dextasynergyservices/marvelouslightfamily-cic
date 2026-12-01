import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema/content";
import { serviceInputSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import {
	AuthGuardError,
	logAuditEvent,
	requireAdminSession,
	requireRole,
} from "@/lib/security/auth-guard";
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
		const [existing] = await db.select().from(services).where(eq(services.id, id)).limit(1);
		if (!existing) {
			return NextResponse.json({ error: "Service not found." }, { status: 404 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = serviceInputSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid service payload." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [slugConflict] = await db
			.select({ id: services.id })
			.from(services)
			.where(and(eq(services.slug, input.slug), ne(services.id, id)))
			.limit(1);

		if (slugConflict) {
			return NextResponse.json(
				{ error: `Another service already uses slug "${input.slug}".` },
				{ status: 409 },
			);
		}

		const [updated] = await db
			.update(services)
			.set({
				slug: input.slug,
				title: input.title,
				eyebrow: input.eyebrow,
				shortDescription: input.shortDescription,
				heroHeadline: input.heroHeadline,
				accentPhrase: input.accentPhrase || null,
				cardImageUrl: input.cardImageUrl || null,
				cardImageHoverUrl: input.cardImageHoverUrl || null,
				iconName: input.iconName,
				activityPillsJson: input.activityPillsJson,
				detailSectionsJson: input.detailSectionsJson,
				faqsJson: input.faqsJson,
				showInMegamenu: input.showInMegamenu,
				sortOrder: input.sortOrder,
				status: input.status,
				seoTitle: input.seoTitle || input.title,
				seoDescription: input.seoDescription || input.shortDescription,
			})
			.where(eq(services.id, id))
			.returning();

		invalidateCacheTags([
			CACHE_TAGS.services,
			CACHE_TAGS.service(existing.slug),
			CACHE_TAGS.service(updated.slug),
		]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "service.update",
			entityType: "service",
			entityId: updated.id,
			metadata: { slug: updated.slug, status: updated.status },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ service: updated }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to update service." }, { status: 500 });
	}
}

export async function DELETE(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireRole("admin", request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		const [deleted] = await db.delete(services).where(eq(services.id, id)).returning();
		if (!deleted) {
			return NextResponse.json({ error: "Service not found." }, { status: 404 });
		}

		invalidateCacheTags([CACHE_TAGS.services, CACHE_TAGS.service(deleted.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "service.delete",
			entityType: "service",
			entityId: id,
			metadata: { slug: deleted.slug },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete service." }, { status: 500 });
	}
}
