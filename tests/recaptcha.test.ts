import { describe, expect, it, vi } from "vitest";
import { isHoneypotTriggered, verifyRecaptchaToken } from "@/lib/recaptcha";

describe("reCAPTCHA v3 & honeypot verification", () => {
	it("detects filled honeypot fields cleanly", () => {
		expect(isHoneypotTriggered("")).toBe(false);
		expect(isHoneypotTriggered("   ")).toBe(false);
		expect(isHoneypotTriggered(undefined)).toBe(false);
		expect(isHoneypotTriggered("bot-link.example")).toBe(true);
	});

	it("rejects missing tokens or missing secrets", async () => {
		const missingToken = await verifyRecaptchaToken("", "contact_submit", {
			secretKey: "test-secret",
		});
		expect(missingToken.ok).toBe(false);
		expect(missingToken.reason).toBe("missing_token");

		const missingSecret = await verifyRecaptchaToken("valid-token", "contact_submit", {
			secretKey: "",
		});
		expect(missingSecret.ok).toBe(false);
		expect(missingSecret.reason).toBe("missing_secret");
	});

	it("passes valid score >= 0.5 with matching action", async () => {
		const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(
				JSON.stringify({
					success: true,
					score: 0.85,
					action: "event_register",
				}),
				{ status: 200 },
			),
		);

		const result = await verifyRecaptchaToken("tok-123", "event_register", {
			secretKey: "test-secret",
			remoteIp: "203.0.113.10",
			fetchFn: fetchMock,
		});

		expect(result.ok).toBe(true);
		expect(result.score).toBe(0.85);
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it("fails on low score (< 0.5), action mismatch, or success: false", async () => {
		const lowScoreFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(
				JSON.stringify({
					success: true,
					score: 0.2,
					action: "contact_submit",
				}),
				{ status: 200 },
			),
		);
		const lowScoreResult = await verifyRecaptchaToken("tok-low", "contact_submit", {
			secretKey: "test-secret",
			fetchFn: lowScoreFetch,
		});
		expect(lowScoreResult.ok).toBe(false);
		expect(lowScoreResult.reason).toBe("low_score");

		const mismatchFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(
				JSON.stringify({
					success: true,
					score: 0.9,
					action: "other_action",
				}),
				{ status: 200 },
			),
		);
		const mismatchResult = await verifyRecaptchaToken("tok-mis", "contact_submit", {
			secretKey: "test-secret",
			fetchFn: mismatchFetch,
		});
		expect(mismatchResult.ok).toBe(false);
		expect(mismatchResult.reason).toBe("action_mismatch");

		const failedFetch = vi.fn<typeof fetch>().mockResolvedValue(
			new Response(
				JSON.stringify({
					success: false,
					"error-codes": ["timeout-or-duplicate"],
				}),
				{ status: 200 },
			),
		);
		const failedResult = await verifyRecaptchaToken("tok-fail", "contact_submit", {
			secretKey: "test-secret",
			fetchFn: failedFetch,
		});
		expect(failedResult.ok).toBe(false);
		expect(failedResult.reason).toBe("verification_failed");
	});
});
