import { and, asc, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { eventFormFields, eventRegistrations, events } from "@/db/schema/events";
import { updateRegistrationSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

interface RouteContext {
	params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const { id } = await context.params;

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

		return NextResponse.json({ fields, registrations }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load event registrations." }, { status: 500 });
	}
}

export async function PATCH(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = updateRegistrationSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid registration update." },
				{ status: 400 },
			);
		}

		const [updated] = await db
			.update(eventRegistrations)
			.set({
				status: parsed.data.status,
				adminNotes: parsed.data.adminNotes ?? undefined,
			})
			.where(
				and(
					eq(eventRegistrations.id, parsed.data.registrationId),
					eq(eventRegistrations.eventId, id),
				),
			)
			.returning();

		if (!updated) {
			return NextResponse.json({ error: "Registration not found." }, { status: 404 });
		}

		const [eventRow] = await db
			.select({ slug: events.slug })
			.from(events)
			.where(eq(events.id, id))
			.limit(1);

		if (eventRow) {
			invalidateCacheTags([CACHE_TAGS.events, CACHE_TAGS.event(eventRow.slug)]);
		}

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "event_registration.update",
			entityType: "event_registration",
			entityId: updated.id,
			metadata: { status: updated.status },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true, registration: updated }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to update registration." }, { status: 500 });
	}
}
