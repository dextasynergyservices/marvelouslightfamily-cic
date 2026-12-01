import { beforeEach, describe, expect, it, vi } from "vitest";
import { SECTION_CATALOG } from "@/lib/admin/section-catalog";
import { CACHE_TAGS } from "@/lib/cache";
import { pageSectionContentSchema } from "@/lib/validators/sections";

const {
	requireAdminSessionMock,
	requireRoleMock,
	logAuditEventMock,
	verifySameOriginMock,
	invalidateCacheTagsMock,
	getAdminPageStudioBySlugMock,
	updateCalls,
	insertCalls,
} = vi.hoisted(() => ({
	requireAdminSessionMock: vi.fn(),
	requireRoleMock: vi.fn(),
	logAuditEventMock: vi.fn(),
	verifySameOriginMock: vi.fn(),
	invalidateCacheTagsMock: vi.fn(),
	getAdminPageStudioBySlugMock: vi.fn(),
	updateCalls: [] as Array<Record<string, unknown>>,
	insertCalls: [] as Array<Record<string, unknown>>,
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
		requireRole: requireRoleMock,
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

vi.mock("@/lib/admin/pages", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/lib/admin/pages")>();
	return {
		...actual,
		getAdminPageStudioBySlug: getAdminPageStudioBySlugMock,
	};
});

vi.mock("@/db", () => {
	const makeTx = () => ({
		update: () => ({
			set: (values: Record<string, unknown>) => {
				updateCalls.push(values);
				return {
					where: () => ({
						returning: async () => [{ id: "page-1", slug: "home", title: "Home" }],
					}),
				};
			},
		}),
		delete: () => ({
			where: async () => [],
		}),
		insert: () => ({
			values: async (values: Record<string, unknown>) => {
				insertCalls.push(values);
				return [];
			},
		}),
		select: () => ({
			from: () => ({
				where: () => ({
					orderBy: async () => [
						{
							id: "11111111-1111-4111-8111-111111111111",
							pageId: "page-1",
							sectionKey: "cta_banner",
							sectionType: "cta_banner",
							sortOrder: 0,
							isVisible: true,
							status: "draft",
							draftContentJson: {
								sectionType: "cta_banner",
								headline: "Updated Draft Headline",
								subtitle: "Sub",
								primaryCta: { label: "Join", href: "/events" },
							},
							publishedContentJson: {
								sectionType: "cta_banner",
								headline: "Original Live Headline",
								subtitle: "Sub",
								primaryCta: { label: "Join", href: "/events" },
							},
						},
					],
				}),
			}),
		}),
	});

	return {
		db: {},
		getPoolDb: () => ({
			transaction: async (fn: (tx: ReturnType<typeof makeTx>) => Promise<unknown>) => fn(makeTx()),
		}),
	};
});

import { POST as PUBLISH_PAGE } from "@/app/api/admin/pages/[pageKey]/publish/route";
import { PUT as SAVE_DRAFT } from "@/app/api/admin/pages/[pageKey]/route";
import { AuthGuardError } from "@/lib/security/auth-guard";

const SECTION_UUID = "11111111-1111-4111-8111-111111111111";

const VALID_CTA_SECTION = {
	sectionType: "cta_banner" as const,
	headline: "Updated Draft Headline",
	accentPhrase: "Draft",
	subtitle: "Join us this week",
	primaryCta: { label: "Book Session", href: "/events" },
};

const LIVE_CTA_SECTION = {
	sectionType: "cta_banner" as const,
	headline: "Original Live Headline",
	subtitle: "Join us this week",
	primaryCta: { label: "Book Session", href: "/events" },
};

describe("Phase 8 Page & Section Studio API", () => {
	beforeEach(() => {
		updateCalls.length = 0;
		insertCalls.length = 0;
		requireAdminSessionMock.mockReset();
		logAuditEventMock.mockReset();
		verifySameOriginMock.mockReset();
		invalidateCacheTagsMock.mockReset();
		getAdminPageStudioBySlugMock.mockReset();

		verifySameOriginMock.mockReturnValue({ ok: true });
		requireAdminSessionMock.mockResolvedValue({
			sessionId: "sess-1",
			user: {
				id: "user-1",
				email: "admin@marvellouslightfamily.org",
				name: "Admin",
				role: "admin",
				isActive: true,
			},
		});
		getAdminPageStudioBySlugMock.mockResolvedValue({
			page: { id: "page-1", slug: "home", title: "Home", pageType: "system", status: "published" },
			sections: [
				{
					id: SECTION_UUID,
					pageId: "page-1",
					sectionKey: "cta_banner",
					sectionType: "cta_banner",
					sortOrder: 0,
					isVisible: true,
					status: "published",
					draftContentJson: VALID_CTA_SECTION,
					publishedContentJson: LIVE_CTA_SECTION,
				},
			],
		});
	});

	it("validates every template factory in SECTION_CATALOG against pageSectionContentSchema", () => {
		expect(SECTION_CATALOG).toHaveLength(18);
		for (const item of SECTION_CATALOG) {
			const parsed = pageSectionContentSchema.safeParse(item.createDefaultContent());
			expect(parsed.success, `Catalog item ${item.sectionType} should be valid`).toBe(true);
		}
	});

	it("saves draft changes updating ONLY draftContentJson and leaves publishedContentJson untouched", async () => {
		const req = new Request("http://localhost:3000/api/admin/pages/home", {
			method: "PUT",
			headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
			body: JSON.stringify({
				title: "Home",
				sections: [
					{
						id: SECTION_UUID,
						sectionKey: "cta_banner",
						sectionType: "cta_banner",
						sortOrder: 0,
						isVisible: true,
						draftContentJson: VALID_CTA_SECTION,
					},
				],
			}),
		});

		const res = await SAVE_DRAFT(req, { params: Promise.resolve({ pageKey: "home" }) });
		expect(res.status).toBe(200);

		const sectionUpdates = updateCalls.filter((call) => "draftContentJson" in call);
		expect(sectionUpdates).toHaveLength(1);
		expect(sectionUpdates[0]).not.toHaveProperty("publishedContentJson");
		expect(invalidateCacheTagsMock).not.toHaveBeenCalled();
		expect(logAuditEventMock).toHaveBeenCalledWith(
			expect.objectContaining({ action: "page.draft_save", entityId: "home" }),
		);
	});

	it("rejects invalid section JSON with HTTP 400", async () => {
		const req = new Request("http://localhost:3000/api/admin/pages/home", {
			method: "PUT",
			headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
			body: JSON.stringify({
				title: "Home",
				sections: [
					{
						id: SECTION_UUID,
						sectionKey: "cta_banner",
						sectionType: "cta_banner",
						sortOrder: 0,
						isVisible: true,
						draftContentJson: { sectionType: "cta_banner", headline: "" },
					},
				],
			}),
		});

		const res = await SAVE_DRAFT(req, { params: Promise.resolve({ pageKey: "home" }) });
		expect(res.status).toBe(400);
	});

	it("publishes draftContentJson to publishedContentJson, emits audit log, and invalidates home page cache", async () => {
		const req = new Request("http://localhost:3000/api/admin/pages/home/publish", {
			method: "POST",
			headers: { Origin: "http://localhost:3000" },
		});

		const res = await PUBLISH_PAGE(req, { params: Promise.resolve({ pageKey: "home" }) });
		expect(res.status).toBe(200);

		const publishUpdates = updateCalls.filter((call) => "publishedContentJson" in call);
		expect(publishUpdates).toHaveLength(1);
		expect(publishUpdates[0].publishedContentJson).toEqual(VALID_CTA_SECTION);
		expect(invalidateCacheTagsMock).toHaveBeenCalledWith([
			CACHE_TAGS.pages,
			CACHE_TAGS.page("home"),
		]);
		expect(logAuditEventMock).toHaveBeenCalledWith(
			expect.objectContaining({ action: "page.publish", entityId: "home" }),
		);
	});

	it("rejects unauthenticated requests with HTTP 401", async () => {
		requireAdminSessionMock.mockRejectedValueOnce(
			new AuthGuardError(401, "Authentication required"),
		);
		const req = new Request("http://localhost:3000/api/admin/pages/home/publish", {
			method: "POST",
		});

		const res = await PUBLISH_PAGE(req, { params: Promise.resolve({ pageKey: "home" }) });
		expect(res.status).toBe(401);
	});
});
