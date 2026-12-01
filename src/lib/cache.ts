import { revalidatePath, revalidateTag, updateTag } from "next/cache";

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

function revalidatePathsForTags(tags: string[]): void {
	const pathsToRevalidate = new Map<string, "layout" | "page">();

	for (const tag of tags) {
		if (tag === CACHE_TAGS.siteSettings || tag === CACHE_TAGS.navigation) {
			pathsToRevalidate.set("/", "layout");
			continue;
		}
		if (tag === CACHE_TAGS.pages) {
			pathsToRevalidate.set("/", "layout");
			continue;
		}
		if (tag.startsWith("page:")) {
			const slug = tag.slice(5);
			if (slug === "home") {
				pathsToRevalidate.set("/", "page");
			} else if (slug) {
				pathsToRevalidate.set(`/${slug}`, "page");
			}
			continue;
		}
		if (tag === CACHE_TAGS.services) {
			pathsToRevalidate.set("/services", "page");
			pathsToRevalidate.set("/", "layout");
			continue;
		}
		if (tag.startsWith("service:")) {
			const slug = tag.slice(8);
			if (slug) pathsToRevalidate.set(`/services/${slug}`, "page");
			continue;
		}
		if (tag === CACHE_TAGS.events) {
			pathsToRevalidate.set("/events", "page");
			pathsToRevalidate.set("/services", "layout");
			pathsToRevalidate.set("/api/public/events", "page");
			continue;
		}
		if (tag.startsWith("event:")) {
			const slug = tag.slice(6);
			if (slug) pathsToRevalidate.set(`/events/${slug}`, "page");
			continue;
		}
		if (tag === CACHE_TAGS.programmes) {
			pathsToRevalidate.set("/programmes", "page");
			pathsToRevalidate.set("/api/public/programmes", "page");
			continue;
		}
		if (tag.startsWith("programme:")) {
			const slug = tag.slice(10);
			if (slug) pathsToRevalidate.set(`/programmes/${slug}`, "page");
			continue;
		}
		if (tag === CACHE_TAGS.blog) {
			pathsToRevalidate.set("/blog", "page");
			pathsToRevalidate.set("/api/public/blog", "page");
			continue;
		}
		if (tag.startsWith("blog:")) {
			const slug = tag.slice(5);
			if (slug) pathsToRevalidate.set(`/blog/${slug}`, "page");
		}
	}

	for (const [path, type] of pathsToRevalidate) {
		try {
			revalidatePath(path, type);
		} catch {
			// Ignore outside Next.js server request contexts (e.g. unit tests)
		}
	}
}

/**
 * Immediately expires Next.js 16 `'use cache'` tags and public routes from both
 * API Route Handlers (`revalidateTag(..., { expire: 0 })` + `revalidatePath`)
 * and Server Actions (`updateTag`), alongside matching in-memory cache prefixes.
 */
export function invalidateCacheTags(tags: string[], memoryPrefixes: string[] = []): void {
	for (const prefix of memoryPrefixes) {
		serverMemoryCache.invalidatePrefix(prefix);
	}

	for (const tag of tags) {
		try {
			revalidateTag(tag, { expire: 0 });
		} catch {
			// Fallback for unit tests or contexts where revalidateTag is inactive
		}
		try {
			updateTag(tag);
		} catch {
			// updateTag only runs inside Server Actions; Route Handlers use revalidateTag above
		}
	}

	revalidatePathsForTags(tags);
}
