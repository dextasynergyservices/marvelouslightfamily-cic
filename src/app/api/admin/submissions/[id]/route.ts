import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactSubmissions } from "@/db/schema/events";
import { updateSubmissionSchema } from "@/lib/admin/cms-validators";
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

		const parsed = updateSubmissionSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid submission update." },
				{ status: 400 },
			);
		}

		const [updated] = await db
			.update(contactSubmissions)
			.set({
				status: parsed.data.status,
				staffNotes: parsed.data.staffNotes ?? undefined,
			})
			.where(eq(contactSubmissions.id, id))
			.returning();

		if (!updated) {
			return NextResponse.json({ error: "Submission not found." }, { status: 404 });
		}

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "submission.update",
			entityType: "contact_submission",
			entityId: id,
			metadata: { status: updated.status },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true, submission: updated }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to update submission." }, { status: 500 });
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
		const [deleted] = await db
			.delete(contactSubmissions)
			.where(eq(contactSubmissions.id, id))
			.returning();
		if (!deleted) {
			return NextResponse.json({ error: "Submission not found." }, { status: 404 });
		}

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "submission.delete",
			entityType: "contact_submission",
			entityId: id,
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete submission." }, { status: 500 });
	}
}
