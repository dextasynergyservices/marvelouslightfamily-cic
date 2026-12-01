import { and, asc, desc, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { eventFormFields, eventRegistrations, events } from "@/db/schema/events";
import { eventInputSchema } from "@/lib/admin/cms-validators";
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
		const [eventRow] = await db.select().from(events).where(eq(events.id, id)).limit(1);
		if (!eventRow) {
			return NextResponse.json({ error: "Event not found." }, { status: 404 });
		}
		const [fields, registrations] = await Promise.all([
			db
				.select()
				.from(eventFormFields)
				.where(eq(eventFormFields.eventId, id))
				.orderBy(asc(eventFormFields.sortOrder)),
			db
				.select()
				.from(eventRegistrations)
				.where(eq(eventRegistrations.eventId, id))
				.orderBy(desc(eventRegistrations.submittedAt)),
		]);
		return NextResponse.json({ event: eventRow, fields, registrations }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load event." }, { status: 500 });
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
		const [existing] = await db.select().from(events).where(eq(events.id, id)).limit(1);
		if (!existing) {
			return NextResponse.json({ error: "Event not found." }, { status: 404 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = eventInputSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid event payload." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [conflict] = await db
			.select({ id: events.id })
			.from(events)
			.where(and(eq(events.slug, input.slug), ne(events.id, id)))
			.limit(1);
		if (conflict) {
			return NextResponse.json(
				{ error: `Another event already uses slug "${input.slug}".` },
				{ status: 409 },
			);
		}

		const [updated] = await db
			.update(events)
			.set({
				slug: input.slug,
				title: input.title,
				eventType: input.eventType,
				programmeId: input.programmeId || null,
				serviceId: input.serviceId || null,
				summary: input.summary,
				sanitizedHtml: sanitizeRichHtml(input.sanitizedHtml),
				sensoryAccessNotes: input.sensoryAccessNotes || null,
				coverImageUrl: input.coverImageUrl || null,
				coverImageAlt: input.coverImageAlt || null,
				startAt: new Date(input.startAt),
				endAt: new Date(input.endAt),
				venueName: input.venueName,
				venueAddress: input.venueAddress,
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
				seoTitle: input.seoTitle || input.title,
				seoDescription: input.seoDescription || input.summary,
			})
			.where(eq(events.id, id))
			.returning();

		invalidateCacheTags([
			CACHE_TAGS.events,
			CACHE_TAGS.event(existing.slug),
			CACHE_TAGS.event(updated.slug),
		]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "event.update",
			entityType: "event",
			entityId: updated.id,
			metadata: { slug: updated.slug, status: updated.status },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ event: updated }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to update event." }, { status: 500 });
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
		const [deleted] = await db.delete(events).where(eq(events.id, id)).returning();
		if (!deleted) {
			return NextResponse.json({ error: "Event not found." }, { status: 404 });
		}

		invalidateCacheTags([CACHE_TAGS.events, CACHE_TAGS.event(deleted.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "event.delete",
			entityType: "event",
			entityId: id,
			metadata: { slug: deleted.slug },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete event." }, { status: 500 });
	}
}
