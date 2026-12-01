import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSessionMock } = vi.hoisted(() => ({
	getSessionMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
	auth: {
		api: {
			getSession: getSessionMock,
		},
	},
}));

import { handleAdminSetupPost } from "@/lib/admin/auth-helpers";
import { AuthGuardError, requireAdminSession, requireRole } from "@/lib/security/auth-guard";

function makeSetupRequest(body: Record<string, unknown>) {
	return new Request("http://localhost:3000/api/admin/setup", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Origin: "http://localhost:3000",
			Host: "localhost:3000",
		},
		body: JSON.stringify(body),
	});
}

describe("Phase 7 Admin Setup & RBAC Guards", () => {
	beforeEach(() => {
		getSessionMock.mockReset();
	});

	it("creates first admin when user count is 0 and permanently rejects subsequent setup calls with 403", async () => {
		let existingUsers = 0;

		const deps = {
			checkRateLimitFn: () => ({
				allowed: true,
				limit: 10,
				remaining: 9,
				resetAt: Date.now() + 60_000,
				retryAfterSeconds: 60,
			}),
			verifySameOriginFn: () => ({ ok: true }),
			verifyRecaptchaFn: async () => ({ ok: true }),
			logAuditFn: async () => {},
			createFirstAdminInTx: async () => {
				if (existingUsers > 0) {
					return { created: false };
				}
				existingUsers += 1;
				return { created: true, userId: "admin-1" };
			},
		};

		const firstRes = await handleAdminSetupPost(
			makeSetupRequest({
				name: "Primary Admin",
				email: "admin@marvellouslightfamily.org",
				password: "SuperSecurePassword123!",
			}),
			deps,
		);
		expect(firstRes.status).toBe(201);

		const secondRes = await handleAdminSetupPost(
			makeSetupRequest({
				name: "Second User",
				email: "attacker@example.org",
				password: "SuperSecurePassword123!",
			}),
			deps,
		);
		expect(secondRes.status).toBe(403);
	});

	it("rejects unauthenticated and deactivated staff sessions with AuthGuardError(401)", async () => {
		getSessionMock.mockResolvedValueOnce(null);
		await expect(requireAdminSession(new Headers())).rejects.toMatchObject({
			name: "AuthGuardError",
			status: 401,
		});

		getSessionMock.mockResolvedValueOnce({
			session: { id: "s1" },
			user: {
				id: "u1",
				email: "inactive@example.org",
				name: "Former Staff",
				role: "admin",
				isActive: false,
			},
		});
		await expect(requireAdminSession(new Headers())).rejects.toBeInstanceOf(AuthGuardError);
	});

	it("enforces admin vs editor role checks cleanly (403 for editor, 200 for admin)", async () => {
		getSessionMock.mockResolvedValueOnce({
			session: { id: "s2" },
			user: {
				id: "u2",
				email: "editor@example.org",
				name: "Hub Editor",
				role: "editor",
				isActive: true,
			},
		});

		await expect(requireRole("admin", new Headers())).rejects.toMatchObject({
			name: "AuthGuardError",
			status: 403,
		});

		getSessionMock.mockResolvedValueOnce({
			session: { id: "s3" },
			user: {
				id: "u3",
				email: "admin@example.org",
				name: "Lead Admin",
				role: "admin",
				isActive: true,
			},
		});

		const session = await requireRole("admin", new Headers());
		expect(session.user.role).toBe("admin");
	});
});
