import { randomBytes } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { staffInvitations, user } from "@/db/schema/auth";
import { hashInviteToken } from "@/lib/admin/auth-helpers";
import { inviteStaffSchema } from "@/lib/admin/cms-validators";
import { sendAdminInviteEmail } from "@/lib/email/send";
import { buildEmailUrl } from "@/lib/email/url";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireRole } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireRole("admin", request.headers);
		const invitations = await db
			.select({
				id: staffInvitations.id,
				email: staffInvitations.email,
				role: staffInvitations.role,
				expiresAt: staffInvitations.expiresAt,
				acceptedAt: staffInvitations.acceptedAt,
				createdAt: staffInvitations.createdAt,
			})
			.from(staffInvitations)
			.orderBy(desc(staffInvitations.createdAt));

		return NextResponse.json({ invitations }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load invitations." }, { status: 500 });
	}
}

export async function POST(request: Request): Promise<NextResponse> {
	try {
		const actor = await requireRole("admin", request.headers);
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

		const parsed = inviteStaffSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid staff invite payload." },
				{ status: 400 },
			);
		}

		const normalizedEmail = parsed.data.email.trim().toLowerCase();
		const [existingUser] = await db
			.select({ id: user.id })
			.from(user)
			.where(eq(user.email, normalizedEmail))
			.limit(1);

		if (existingUser) {
			return NextResponse.json(
				{ error: "A staff account with that email already exists." },
				{ status: 409 },
			);
		}

		const rawToken = randomBytes(32).toString("hex");
		const tokenHash = hashInviteToken(rawToken);
		const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

		const [invitation] = await db
			.insert(staffInvitations)
			.values({
				email: normalizedEmail,
				role: parsed.data.role,
				tokenHash,
				invitedBy: actor.user.id,
				expiresAt,
			})
			.returning({
				id: staffInvitations.id,
				email: staffInvitations.email,
				role: staffInvitations.role,
				expiresAt: staffInvitations.expiresAt,
				acceptedAt: staffInvitations.acceptedAt,
				createdAt: staffInvitations.createdAt,
			});

		const inviteUrl = buildEmailUrl(`/admin/invite/${rawToken}`);
		try {
			await sendAdminInviteEmail(
				{ email: normalizedEmail },
				{
					recipientEmail: normalizedEmail,
					invitedByName: actor.user.name,
					role: parsed.data.role,
					inviteUrl,
					expiresInLabel: "48 hours",
				},
			);
		} catch {
			// Record remains usable; log clean status without failing if Brevo key is unset locally.
		}

		await logAuditEvent({
			actorUserId: actor.user.id,
			actorEmail: actor.user.email,
			action: "staff.invite",
			entityType: "staff_invitation",
			entityId: invitation.id,
			metadata: { email: normalizedEmail, role: parsed.data.role },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true, invitation }, { status: 201 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to send staff invitation." }, { status: 500 });
	}
}
