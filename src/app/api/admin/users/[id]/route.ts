import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { session as sessionTable, user } from "@/db/schema/auth";
import { updateStaffUserSchema } from "@/lib/admin/cms-validators";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireRole } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

interface RouteContext {
	params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const actor = await requireRole("admin", request.headers);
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

		const parsed = updateStaffUserSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid user update." },
				{ status: 400 },
			);
		}

		if (actor.user.id === id && parsed.data.isActive === false) {
			return NextResponse.json(
				{ error: "You cannot deactivate your own active administrator account." },
				{ status: 400 },
			);
		}

		if (parsed.data.role !== undefined || parsed.data.isActive !== undefined) {
			const [updated] = await db
				.update(user)
				.set({
					...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
					...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
				})
				.where(eq(user.id, id))
				.returning();
			if (!updated) {
				return NextResponse.json({ error: "Staff account not found." }, { status: 404 });
			}
		}

		if (parsed.data.revokeSessions || parsed.data.isActive === false) {
			await db.delete(sessionTable).where(eq(sessionTable.userId, id));
		}

		await logAuditEvent({
			actorUserId: actor.user.id,
			actorEmail: actor.user.email,
			action: "staff.update",
			entityType: "user",
			entityId: id,
			metadata: parsed.data,
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to update staff account." }, { status: 500 });
	}
}
