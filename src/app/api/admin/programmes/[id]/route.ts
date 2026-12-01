import { and, asc, desc, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { programmes } from "@/db/schema/content";
import { programmeFormFields, programmeRegistrations } from "@/db/schema/events";
import { programmeInputSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { sanitizeRichHtml } from "@/lib/sanitize";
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

export async function GET(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const { id } = await context.params;
		const [programme] = await db.select().from(programmes).where(eq(programmes.id, id)).limit(1);
		if (!programme) {
			return NextResponse.json({ error: "Programme not found." }, { status: 404 });
		}
		const [fields, registrations] = await Promise.all([
			db
				.select()
				.from(programmeFormFields)
				.where(eq(programmeFormFields.programmeId, id))
				.orderBy(asc(programmeFormFields.sortOrder)),
			db
				.select()
				.from(programmeRegistrations)
				.where(eq(programmeRegistrations.programmeId, id))
				.orderBy(desc(programmeRegistrations.submittedAt)),
		]);
		return NextResponse.json({ programme, fields, registrations }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load programme." }, { status: 500 });
	}
}

export async function PUT(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		const [existing] = await db.select().from(programmes).where(eq(programmes.id, id)).limit(1);
		if (!existing) {
			return NextResponse.json({ error: "Programme not found." }, { status: 404 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = programmeInputSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid programme payload." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [conflict] = await db
			.select({ id: programmes.id })
			.from(programmes)
			.where(and(eq(programmes.slug, input.slug), ne(programmes.id, id)))
			.limit(1);
		if (conflict) {
			return NextResponse.json(
				{ error: `Another programme already uses slug "${input.slug}".` },
				{ status: 409 },
			);
		}

		const [updated] = await db
			.update(programmes)
			.set({
				slug: input.slug,
				title: input.title,
				eyebrow: input.eyebrow,
				tagline: input.tagline,
				ageRange: input.ageRange,
				scheduleText: input.scheduleText,
				venueText: input.venueText,
				summary: input.summary,
				sanitizedHtml: sanitizeRichHtml(input.sanitizedHtml),
				sensoryAccessNotes: input.sensoryAccessNotes || null,
				coverImageUrl: input.coverImageUrl || null,
				coverImageAlt: input.coverImageAlt || null,
				highlightsJson: input.highlightsJson,
				isFeatured: input.isFeatured,
				registrationEnabled: input.registrationEnabled,
				capacity: input.capacity ?? null,
				waitlistEnabled: input.waitlistEnabled,
				registrationOpensAt: input.registrationOpensAt ? new Date(input.registrationOpensAt) : null,
				registrationClosesAt: input.registrationClosesAt
					? new Date(input.registrationClosesAt)
					: null,
				confirmationMessage: input.confirmationMessage || null,
				confirmationEmailNote: input.confirmationEmailNote || null,
				status: input.status,
				sortOrder: input.sortOrder,
				seoTitle: input.seoTitle || input.title,
				seoDescription: input.seoDescription || input.summary,
			})
			.where(eq(programmes.id, id))
			.returning();

		invalidateCacheTags([
			CACHE_TAGS.programmes,
			CACHE_TAGS.programme(existing.slug),
			CACHE_TAGS.programme(updated.slug),
		]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "programme.update",
			entityType: "programme",
			entityId: updated.id,
			metadata: { slug: updated.slug, status: updated.status },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ programme: updated }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to update programme." }, { status: 500 });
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
		const [deleted] = await db.delete(programmes).where(eq(programmes.id, id)).returning();
		if (!deleted) {
			return NextResponse.json({ error: "Programme not found." }, { status: 404 });
		}

		invalidateCacheTags([CACHE_TAGS.programmes, CACHE_TAGS.programme(deleted.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "programme.delete",
			entityType: "programme",
			entityId: id,
			metadata: { slug: deleted.slug },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete programme." }, { status: 500 });
	}
}
