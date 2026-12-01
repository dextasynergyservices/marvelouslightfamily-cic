import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { eventRegistrations, events } from "@/db/schema/events";
import { broadcastPayloadSchema, dispatchRegistrantBroadcast } from "@/lib/admin/broadcast";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

interface RouteContext {
	params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		const [eventRow] = await db
			.select({ id: events.id, title: events.title, slug: events.slug })
			.from(events)
			.where(eq(events.id, id))
			.limit(1);
		if (!eventRow) {
			return NextResponse.json({ error: "Event not found." }, { status: 404 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = broadcastPayloadSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid email broadcast payload." },
				{ status: 400 },
			);
		}

		const recipients = await db
			.select({
				id: eventRegistrations.id,
				primaryName: eventRegistrations.primaryName,
				primaryEmail: eventRegistrations.primaryEmail,
				registrationCode: eventRegistrations.registrationCode,
			})
			.from(eventRegistrations)
			.where(
				and(
					eq(eventRegistrations.eventId, id),
					inArray(eventRegistrations.id, parsed.data.recipientIds),
				),
			);

		const result = await dispatchRegistrantBroadcast({
			targetType: "event",
			targetId: eventRow.id,
			contextLabel: eventRow.title,
			ctaUrl: `/events/${eventRow.slug}`,
			recipients,
			subject: parsed.data.subject,
			bodyHtml: parsed.data.bodyHtml,
			inlineImageUrl: parsed.data.inlineImageUrl,
			inlineImageAlt: parsed.data.inlineImageAlt,
			attachments: parsed.data.attachments,
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			ipAddress: getClientIp(request),
		});

		if (!result.ok) {
			return NextResponse.json(
				{ error: result.error },
				{
					status: result.status,
					headers: result.retryAfterSeconds
						? { "Retry-After": String(result.retryAfterSeconds) }
						: undefined,
				},
			);
		}

		return NextResponse.json(
			{ ok: true, sentCount: result.sentCount, messageIds: result.messageIds },
			{ status: 200 },
		);
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to send registrant broadcast." }, { status: 500 });
	}
}
