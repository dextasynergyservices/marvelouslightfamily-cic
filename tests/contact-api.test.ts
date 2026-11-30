import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleContactPost } from "@/lib/contact/submit";
import { rateLimiter } from "@/lib/rate-limit";

function makeContactRequest(body: unknown, options?: { ip?: string; origin?: string }): Request {
	return new Request("http://localhost:3000/api/public/contact", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			origin: options?.origin ?? "http://localhost:3000",
			"x-forwarded-for": options?.ip ?? "203.0.113.99",
		},
		body: typeof body === "string" ? body : JSON.stringify(body),
	});
}

const VALID_PAYLOAD = {
	enquiryType: "parent_carer",
	name: "Sarah Johnson",
	email: "sarah@example.org",
	phone: "07574 321897",
	message: "Hello, we would like to ask about Thursdays at Brilliant Minds Family Hub.",
	consentGiven: true,
	website: "",
	recaptchaToken: "mock-token",
};

describe("POST /api/public/contact handler", () => {
	beforeEach(() => {
		rateLimiter.clear();
	});

	afterEach(() => {
		rateLimiter.clear();
	});

	it("returns 400 on invalid Zod payload without calling DB or email", async () => {
		const insertSubmission = vi.fn();
		const dispatchEmails = vi.fn();

		const response = await handleContactPost(
			makeContactRequest({
				enquiryType: "parent_carer",
				name: "A",
				email: "not-an-email",
				message: "short",
				consentGiven: false,
			}),
			{ insertSubmission, dispatchEmails },
		);

		expect(response.status).toBe(400);
		expect(insertSubmission).not.toHaveBeenCalled();
		expect(dispatchEmails).not.toHaveBeenCalled();
	});

	it("silently returns 200 when honeypot field is filled without DB write or emails", async () => {
		const insertSubmission = vi.fn();
		const dispatchEmails = vi.fn();

		const response = await handleContactPost(
			makeContactRequest({
				...VALID_PAYLOAD,
				website: "https://spam-bot.example",
			}),
			{ insertSubmission, dispatchEmails },
		);

		expect(response.status).toBe(200);
		const json = (await response.json()) as { ok: boolean; referenceCode: string };
		expect(json.ok).toBe(true);
		expect(insertSubmission).not.toHaveBeenCalled();
		expect(dispatchEmails).not.toHaveBeenCalled();
	});

	it("returns 403 when reCAPTCHA verification fails", async () => {
		const insertSubmission = vi.fn();

		const response = await handleContactPost(makeContactRequest(VALID_PAYLOAD), {
			verifyRecaptchaFn: async () => ({ ok: false }),
			insertSubmission,
		});

		expect(response.status).toBe(403);
		expect(insertSubmission).not.toHaveBeenCalled();
	});

	it("enforces burst sliding-window rate limiting and returns 429 on 6th request", async () => {
		const insertSubmission = vi.fn(async () => ({ id: "11111111-2222-3333-4444-555555555555" }));
		const dispatchEmails = vi.fn(async () => {});
		const scheduleBackground = (task: () => Promise<void>) => {
			void task();
		};

		for (let i = 0; i < 5; i++) {
			const okRes = await handleContactPost(
				makeContactRequest(VALID_PAYLOAD, { ip: "198.51.100.7" }),
				{
					verifyRecaptchaFn: async () => ({ ok: true }),
					insertSubmission,
					dispatchEmails,
					scheduleBackground,
				},
			);
			expect(okRes.status).toBe(200);
		}

		const blockedRes = await handleContactPost(
			makeContactRequest(VALID_PAYLOAD, { ip: "198.51.100.7" }),
			{
				verifyRecaptchaFn: async () => ({ ok: true }),
				insertSubmission,
				dispatchEmails,
				scheduleBackground,
			},
		);

		expect(blockedRes.status).toBe(429);
		expect(blockedRes.headers.get("Retry-After")).toBeTruthy();
	});

	it("persists valid contact submissions and dispatches confirmation and admin emails", async () => {
		const insertSubmission = vi.fn(async () => ({
			id: "abcdef12-3456-7890-abcd-ef1234567890",
		}));
		const dispatchEmails = vi.fn(async () => {});
		const bgTasks: Promise<void>[] = [];

		const response = await handleContactPost(
			makeContactRequest(VALID_PAYLOAD, { ip: "198.51.100.88" }),
			{
				verifyRecaptchaFn: async () => ({ ok: true }),
				insertSubmission,
				dispatchEmails,
				scheduleBackground: (task) => {
					bgTasks.push(task());
				},
			},
		);

		expect(response.status).toBe(200);
		const json = (await response.json()) as { ok: boolean; referenceCode: string };
		expect(json.ok).toBe(true);
		expect(json.referenceCode).toBe("ENQ-ABCDEF");

		await Promise.all(bgTasks);
		expect(insertSubmission).toHaveBeenCalledTimes(1);
		expect(dispatchEmails).toHaveBeenCalledTimes(1);
	});
});
