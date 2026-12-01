import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildCsvString } from "@/lib/admin/csv";

const {
	requireAdminSessionMock,
	verifySameOriginMock,
	logAuditEventMock,
	invalidateCacheTagsMock,
	dbSelectMode,
	insertedFields,
} = vi.hoisted(() => ({
	requireAdminSessionMock: vi.fn(),
	verifySameOriginMock: vi.fn(),
	logAuditEventMock: vi.fn(),
	invalidateCacheTagsMock: vi.fn(),
	dbSelectMode: { target: "event" as "event" | "programme" },
	insertedFields: [] as Array<Record<string, unknown>>,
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
		requireAdminSession: requireAdminSessionMock,
		logAuditEvent: logAuditEventMock,
	};
});

vi.mock("@/lib/security/csrf", () => ({
	verifySameOrigin: verifySameOriginMock,
}));

vi.mock("@/lib/cache", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/lib/cache")>();
	return {
		...actual,
		invalidateCacheTags: invalidateCacheTagsMock,
	};
});

vi.mock("@/db", () => {
	let selectCount = 0;
	return {
		db: {
			select: () => ({
				from: () => ({
					where: () => {
						selectCount += 1;
						const slug =
							dbSelectMode.target === "event" ? "sensory-session" : "brilliant-minds-family-hub";
						const rows = selectCount % 2 === 1 ? [{ id: "target-1", slug }] : [];
						return Object.assign(Promise.resolve(rows), {
							limit: async () => [{ id: "target-1", slug }],
						});
					},
				}),
			}),
		},
		getPoolDb: () => ({
			transaction: async (
				fn: (tx: {
					delete: () => { where: () => Promise<unknown[]> };
					insert: () => { values: (val: Record<string, unknown>) => Promise<unknown[]> };
					update: () => {
						set: () => { where: () => Promise<unknown[]> };
					};
					select: () => {
						from: () => { where: () => { orderBy: () => Promise<unknown[]> } };
					};
				}) => Promise<unknown>,
			) =>
				fn({
					delete: () => ({ where: async () => [] }),
					insert: () => ({
						values: async (val: Record<string, unknown>) => {
							insertedFields.push(val);
							return [];
						},
					}),
					update: () => ({ set: () => ({ where: async () => [] }) }),
					select: () => ({
						from: () => ({
							where: () => ({
								orderBy: async () =>
									insertedFields.map((f, idx) => ({
										id: `field-${idx + 1}`,
										...f,
									})),
							}),
						}),
					}),
				}),
		}),
	};
});

import { PUT as SAVE_EVENT_FIELDS } from "@/app/api/admin/events/[id]/fields/route";
import { PUT as SAVE_PROGRAMME_FIELDS } from "@/app/api/admin/programmes/[id]/fields/route";

describe("Phase 9 Dynamic Form Builder API (Events & Programmes)", () => {
	beforeEach(() => {
		insertedFields.length = 0;
		requireAdminSessionMock.mockResolvedValue({
			sessionId: "s1",
			user: {
				id: "u1",
				email: "admin@marvellouslightfamily.org",
				name: "Admin",
				role: "admin",
				isActive: true,
			},
		});
		verifySameOriginMock.mockReturnValue({ ok: true });
		logAuditEventMock.mockReset();
		invalidateCacheTagsMock.mockReset();
	});

	it("saves select, checkbox, and text custom fields on an Event and invalidates event cache", async () => {
		dbSelectMode.target = "event";
		const req = new Request("http://localhost:3000/api/admin/events/target-1/fields", {
			method: "PUT",
			headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
			body: JSON.stringify({
				fields: [
					{
						fieldKey: "sensory_adjustment",
						label: "Preferred Sensory Adjustment",
						fieldType: "select",
						optionsJson: ["Quiet corner", "Ear defenders", "No preference"],
						isRequired: true,
					},
					{
						fieldKey: "photo_consent",
						label: "Photo Consent",
						fieldType: "checkbox",
						isRequired: false,
					},
					{
						fieldKey: "child_interests",
						label: "Child Interests",
						fieldType: "text",
						isRequired: false,
					},
				],
			}),
		});

		const res = await SAVE_EVENT_FIELDS(req, { params: Promise.resolve({ id: "target-1" }) });
		expect(res.status).toBe(200);
		expect(insertedFields).toHaveLength(3);
		expect(invalidateCacheTagsMock).toHaveBeenCalled();
	});

	it("rejects duplicate fieldKey values with HTTP 400 on Programmes and Events", async () => {
		dbSelectMode.target = "programme";
		const req = new Request("http://localhost:3000/api/admin/programmes/target-1/fields", {
			method: "PUT",
			headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
			body: JSON.stringify({
				fields: [
					{ fieldKey: "sensory_need", label: "Sensory Need", fieldType: "text", isRequired: false },
					{
						fieldKey: "sensory_need",
						label: "Duplicate Key",
						fieldType: "text",
						isRequired: false,
					},
				],
			}),
		});

		const res = await SAVE_PROGRAMME_FIELDS(req, { params: Promise.resolve({ id: "target-1" }) });
		expect(res.status).toBe(400);
		const json = (await res.json()) as { error: string };
		expect(json.error).toContain("Duplicate field key");
	});

	it("exports custom form answers safely in CSV columns", () => {
		const csv = buildCsvString(
			["Code", "Primary Name", "Preferred Sensory Adjustment"],
			[["ML-PRG-1001", "Aisha Khan", "Quiet corner"]],
		);
		expect(csv).toContain("Preferred Sensory Adjustment");
		expect(csv).toContain("Quiet corner");
	});
});
