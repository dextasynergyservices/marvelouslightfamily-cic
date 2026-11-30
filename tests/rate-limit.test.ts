import { describe, expect, it } from "vitest";
import {
	getClientIp,
	RATE_LIMIT_PRESETS,
	rateLimitResponse,
	SlidingWindowRateLimiter,
} from "@/lib/rate-limit";

describe("SlidingWindowRateLimiter", () => {
	it("permits N requests, blocks request N+1 with remaining 0, and resets after window", () => {
		let currentTime = 1_000_000;
		const limiter = new SlidingWindowRateLimiter({ now: () => currentTime });
		const config = { limit: 3, windowMs: 60_000 };

		const first = limiter.check("contact:1.2.3.4", config);
		const second = limiter.check("contact:1.2.3.4", config);
		const third = limiter.check("contact:1.2.3.4", config);
		const blocked = limiter.check("contact:1.2.3.4", config);

		expect(first.allowed).toBe(true);
		expect(first.remaining).toBe(2);
		expect(second.allowed).toBe(true);
		expect(second.remaining).toBe(1);
		expect(third.allowed).toBe(true);
		expect(third.remaining).toBe(0);

		expect(blocked.allowed).toBe(false);
		expect(blocked.remaining).toBe(0);
		expect(blocked.retryAfterSeconds).toBe(60);

		currentTime += 60_001;
		const afterReset = limiter.check("contact:1.2.3.4", config);
		expect(afterReset.allowed).toBe(true);
		expect(afterReset.remaining).toBe(2);
	});

	it("prunes stale buckets and caps total tracked keys at maxBuckets", () => {
		const currentTime = 500_000;
		const limiter = new SlidingWindowRateLimiter({ maxBuckets: 3, now: () => currentTime });
		const config = { limit: 2, windowMs: 10_000 };

		limiter.check("k1", config);
		limiter.check("k2", config);
		limiter.check("k3", config);
		expect(limiter.size).toBe(3);

		limiter.check("k4", config);
		expect(limiter.size).toBeLessThanOrEqual(3);
	});

	it("defines expected security presets", () => {
		expect(RATE_LIMIT_PRESETS.contact_submit.limit).toBe(5);
		expect(RATE_LIMIT_PRESETS.event_register.limit).toBe(8);
		expect(RATE_LIMIT_PRESETS.programme_register.limit).toBe(8);
		expect(RATE_LIMIT_PRESETS.admin_login.limit).toBe(10);
		expect(RATE_LIMIT_PRESETS.admin_email_broadcast.limit).toBe(10);
		expect(RATE_LIMIT_PRESETS.public_read.limit).toBe(120);
	});

	it("extracts client IP and builds HTTP 429 response with rate-limit headers", async () => {
		const req = new Request("https://marvellouslightfamily.org.uk/api/contact", {
			headers: { "x-forwarded-for": "203.0.113.42, 10.0.0.1" },
		});
		expect(getClientIp(req)).toBe("203.0.113.42");

		const response = rateLimitResponse({
			allowed: false,
			limit: 5,
			remaining: 0,
			resetAt: 1_700_000_000_000,
			retryAfterSeconds: 45,
		});

		expect(response.status).toBe(429);
		expect(response.headers.get("Retry-After")).toBe("45");
		expect(response.headers.get("X-RateLimit-Limit")).toBe("5");
		expect(response.headers.get("X-RateLimit-Remaining")).toBe("0");
		const payload = (await response.json()) as { error: string; retryAfterSeconds: number };
		expect(payload.retryAfterSeconds).toBe(45);
	});
});
