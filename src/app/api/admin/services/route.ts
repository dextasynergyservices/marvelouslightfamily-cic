import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema/content";
import { serviceInputSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const rows = await db
			.select()
			.from(services)
			.orderBy(asc(services.sortOrder), asc(services.title));
		return NextResponse.json({ services: rows }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load services." }, { status: 500 });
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

		const parsed = serviceInputSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid service payload." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [conflict] = await db
			.select({ id: services.id })
			.from(services)
			.where(eq(services.slug, input.slug))
			.limit(1);

		if (conflict) {
			return NextResponse.json(
				{ error: `A service with slug "/services/${input.slug}" already exists.` },
				{ status: 409 },
			);
		}

		const [created] = await db
			.insert(services)
			.values({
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
			.returning();

		invalidateCacheTags([CACHE_TAGS.services, CACHE_TAGS.service(created.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "service.create",
			entityType: "service",
			entityId: created.id,
			metadata: { slug: created.slug, title: created.title },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ service: created }, { status: 201 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to create service." }, { status: 500 });
	}
}
