import { afterEach, describe, expect, it } from "vitest";
import { hasLiveDatabaseUrl } from "@/db";
import { CACHE_TAGS, invalidateCacheTags, MemoryTtlCache, serverMemoryCache } from "@/lib/cache";

describe("Phase 1 Cache Layer", () => {
	const originalDbUrl = process.env.DATABASE_URL;

	afterEach(() => {
		if (originalDbUrl === undefined) {
			delete process.env.DATABASE_URL;
		} else {
			process.env.DATABASE_URL = originalDbUrl;
		}
	});
	it("stores and retrieves entries within TTL and expires them afterwards", () => {
		const cache = new MemoryTtlCache({ maxEntries: 10, defaultTtlMs: 1_000 });
		cache.set("k1", { ok: true }, 1_000, 10_000);

		expect(cache.get<{ ok: boolean }>("k1", 10_500)).toEqual({ ok: true });
		expect(cache.get("k1", 11_000)).toBeUndefined();
		expect(cache.size).toBe(0);
	});

	it("evicts the least-recently-used entry when maxEntries is exceeded", () => {
		const cache = new MemoryTtlCache({ maxEntries: 2, defaultTtlMs: 5_000 });
		cache.set("a", 1, 5_000, 1_000);
		cache.set("b", 2, 5_000, 1_001);

		// Access "a" so "b" becomes least recently used
		expect(cache.get("a", 1_002)).toBe(1);

		cache.set("c", 3, 5_000, 1_003);
		expect(cache.get("a", 1_004)).toBe(1);
		expect(cache.get("b", 1_004)).toBeUndefined();
		expect(cache.get("c", 1_004)).toBe(3);
	});

	it("invalidates entries matching a prefix and bridges invalidateCacheTags cleanly", () => {
		serverMemoryCache.clear();
		serverMemoryCache.set("event:session-1", { seats: 12 }, 30_000);
		serverMemoryCache.set("event:session-2", { seats: 8 }, 30_000);
		serverMemoryCache.set("service:sensory", { active: true }, 30_000);

		invalidateCacheTags([CACHE_TAGS.events], ["event:"]);

		expect(serverMemoryCache.get("event:session-1")).toBeUndefined();
		expect(serverMemoryCache.get("event:session-2")).toBeUndefined();
		expect(serverMemoryCache.get("service:sensory")).toEqual({ active: true });
		serverMemoryCache.clear();
	});

	it("detects live vs placeholder DATABASE_URL for CI-safe builds", () => {
		delete process.env.DATABASE_URL;
		expect(hasLiveDatabaseUrl()).toBe(false);

		process.env.DATABASE_URL =
			"postgresql://placeholder:placeholder@localhost:5432/placeholder?sslmode=require";
		expect(hasLiveDatabaseUrl()).toBe(false);

		process.env.DATABASE_URL =
			"postgresql://user:pass@ep-cool-sky.aws.neon.tech/neondb?sslmode=require";
		expect(hasLiveDatabaseUrl()).toBe(true);
	});
});
