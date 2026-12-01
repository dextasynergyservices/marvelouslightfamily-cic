import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { staffInvitations } from "@/db/schema/auth";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireRole } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function DELETE(
	request: Request,
	context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
	try {
		const actor = await requireRole("admin", request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		const [deleted] = await db
			.delete(staffInvitations)
			.where(eq(staffInvitations.id, id))
			.returning();
		if (!deleted) {
			return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
		}

		await logAuditEvent({
			actorUserId: actor.user.id,
			actorEmail: actor.user.email,
			action: "staff.invite_revoke",
			entityType: "staff_invitation",
			entityId: id,
			metadata: { email: deleted.email },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to revoke invitation." }, { status: 500 });
	}
}
