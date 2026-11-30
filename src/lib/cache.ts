import { updateTag } from "next/cache";

export const CACHE_TAGS = {
	siteSettings: "site-settings",
	navigation: "navigation",
	pages: "pages",
	page: (slug: string) => `page:${slug}`,
	services: "services",
	service: (slug: string) => `service:${slug}`,
	blog: "blog",
	blogPost: (slug: string) => `blog:${slug}`,
	programmes: "programmes",
	programme: (slug: string) => `programme:${slug}`,
	events: "events",
	event: (slug: string) => `event:${slug}`,
} as const;

interface CacheEntry<T> {
	value: T;
	expiresAt: number;
}

/**
 * Bounded in-memory LRU + TTL cache (no external Redis required).
 * Automatically evicts the least-recently-used key when `maxEntries` is reached.
 */
export class MemoryTtlCache {
	private readonly store = new Map<string, CacheEntry<unknown>>();
	private readonly maxEntries: number;
	private readonly defaultTtlMs: number;

	constructor(options?: { maxEntries?: number; defaultTtlMs?: number }) {
		this.maxEntries = options?.maxEntries ?? 500;
		this.defaultTtlMs = options?.defaultTtlMs ?? 60_000;
	}

	get<T>(key: string, now = Date.now()): T | undefined {
		const entry = this.store.get(key);
		if (!entry) {
			return undefined;
		}

		if (entry.expiresAt <= now) {
			this.store.delete(key);
			return undefined;
		}

		// Refresh insertion order for true LRU eviction
		this.store.delete(key);
		this.store.set(key, entry);
		return entry.value as T;
	}

	set<T>(key: string, value: T, ttlMs = this.defaultTtlMs, now = Date.now()): void {
		if (this.store.has(key)) {
			this.store.delete(key);
		} else if (this.store.size >= this.maxEntries) {
			const oldestKey = this.store.keys().next().value;
			if (oldestKey !== undefined) {
				this.store.delete(oldestKey);
			}
		}

		this.store.set(key, {
			value,
			expiresAt: now + Math.max(1, ttlMs),
		});
	}

	delete(key: string): boolean {
		return this.store.delete(key);
	}

	invalidatePrefix(prefix: string): number {
		let removed = 0;
		for (const key of this.store.keys()) {
			if (key.startsWith(prefix)) {
				this.store.delete(key);
				removed += 1;
			}
		}
		return removed;
	}

	clear(): void {
		this.store.clear();
	}

	get size(): number {
		return this.store.size;
	}
}

export const serverMemoryCache = new MemoryTtlCache({
	maxEntries: 500,
	defaultTtlMs: 30_000,
});

/**
 * Invalidates Next.js 16 `'use cache'` tags immediately via `updateTag`
 * alongside matching in-memory cache prefixes.
 */
export function invalidateCacheTags(tags: string[], memoryPrefixes: string[] = []): void {
	for (const prefix of memoryPrefixes) {
		serverMemoryCache.invalidatePrefix(prefix);
	}

	for (const tag of tags) {
		try {
			updateTag(tag);
		} catch {
			// updateTag is only active inside Next.js server request/action contexts
		}
	}
}
