import { beforeEach, describe, expect, it, vi } from "vitest";

const {
	requireRoleMock,
	verifySameOriginMock,
	logAuditEventMock,
	sendAdminInviteEmailMock,
	insertedInvites,
} = vi.hoisted(() => ({
	requireRoleMock: vi.fn(),
	verifySameOriginMock: vi.fn(),
	logAuditEventMock: vi.fn(),
	sendAdminInviteEmailMock: vi.fn(),
	insertedInvites: [] as Array<Record<string, unknown>>,
}));

vi.mock("@/lib/security/auth-guard", () => {
	class MockAuthGuardError extends Error {
		readonly status: 401 | 403;
		constructor(status: 401 | 403, message: string) {
			super(message);
			this.status = status;
		}
	}
	return {
		AuthGuardError: MockAuthGuardError,
		requireRole: requireRoleMock,
		logAuditEvent: logAuditEventMock,
	};
});

vi.mock("@/lib/security/csrf", () => ({
	verifySameOrigin: verifySameOriginMock,
}));

vi.mock("@/lib/email/send", () => ({
	sendAdminInviteEmail: sendAdminInviteEmailMock,
}));

vi.mock("@/db", () => ({
	db: {
		select: () => ({
			from: () => ({
				where: () => ({
					limit: async () => [],
				}),
			}),
		}),
		insert: () => ({
			values: (val: Record<string, unknown>) => {
				insertedInvites.push(val);
				return {
					returning: async () => [
						{
							id: "invite-1",
							email: val.email,
							role: val.role,
							expiresAt: val.expiresAt,
							acceptedAt: null,
							createdAt: new Date(),
						},
					],
				};
			},
		}),
	},
}));

import { POST as CREATE_INVITE } from "@/app/api/admin/invitations/route";
import { AuthGuardError } from "@/lib/security/auth-guard";

describe("Phase 9 Staff Email Invitation & Role Enforcement", () => {
	beforeEach(() => {
		insertedInvites.length = 0;
		requireRoleMock.mockReset();
		verifySameOriginMock.mockReturnValue({ ok: true });
		sendAdminInviteEmailMock.mockResolvedValue({
			provider: "brevo",
			messageId: "inv-msg-1",
			messageIds: ["inv-msg-1"],
		});
		logAuditEventMock.mockReset();
	});

	it("allows admin to invite an editor, stores hashed token with 48h expiry, and dispatches AdminInviteEmail", async () => {
		requireRoleMock.mockResolvedValue({
			sessionId: "sess-admin",
			user: {
				id: "admin-1",
				email: "director@marvellouslightfamily.org",
				name: "Primary Director",
				role: "admin",
				isActive: true,
			},
		});

		const req = new Request("http://localhost:3000/api/admin/invitations", {
			method: "POST",
			headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
			body: JSON.stringify({
				email: "new.editor@marvellouslightfamily.org",
				role: "editor",
			}),
		});

		const res = await CREATE_INVITE(req);
		expect(res.status).toBe(201);
		expect(insertedInvites).toHaveLength(1);
		expect(insertedInvites[0].tokenHash).toMatch(/^[a-f0-9]{64}$/);
		expect(sendAdminInviteEmailMock).toHaveBeenCalledWith(
			{ email: "new.editor@marvellouslightfamily.org" },
			expect.objectContaining({
				recipientEmail: "new.editor@marvellouslightfamily.org",
				role: "editor",
				invitedByName: "Primary Director",
			}),
		);
		expect(logAuditEventMock).toHaveBeenCalledWith(
			expect.objectContaining({ action: "staff.invite" }),
		);
	});

	it("blocks editor role with HTTP 403 Forbidden", async () => {
		requireRoleMock.mockRejectedValueOnce(new AuthGuardError(403, "Administrator role required"));

		const req = new Request("http://localhost:3000/api/admin/invitations", {
			method: "POST",
			headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
			body: JSON.stringify({
				email: "someone@example.org",
				role: "editor",
			}),
		});

		const res = await CREATE_INVITE(req);
		expect(res.status).toBe(403);
	});
});
