import { NextResponse } from "next/server";

export interface RateLimitConfig {
	limit: number;
	windowMs: number;
}

export interface RateLimitResult {
	allowed: boolean;
	limit: number;
	remaining: number;
	resetAt: number;
	retryAfterSeconds: number;
}

export const RATE_LIMIT_PRESETS = {
	contact_submit: { limit: 5, windowMs: 15 * 60_000 },
	event_register: { limit: 8, windowMs: 15 * 60_000 },
	programme_register: { limit: 8, windowMs: 15 * 60_000 },
	admin_login: { limit: 10, windowMs: 15 * 60_000 },
	admin_email_broadcast: { limit: 10, windowMs: 60 * 60_000 },
	public_read: { limit: 120, windowMs: 60_000 },
} as const satisfies Record<string, RateLimitConfig>;

interface BucketEntry {
	timestamps: number[];
	windowMs: number;
	lastSeenAt: number;
}

/**
 * Bounded in-memory sliding-window rate limiter using per-key timestamp arrays.
 * Automatically prunes stale entries when bucket count approaches `maxBuckets`.
 */
export class SlidingWindowRateLimiter {
	private readonly buckets = new Map<string, BucketEntry>();
	private readonly maxBuckets: number;
	private readonly nowFn: () => number;

	constructor(options?: { maxBuckets?: number; now?: () => number }) {
		this.maxBuckets = options?.maxBuckets ?? 10_000;
		this.nowFn = options?.now ?? (() => Date.now());
	}

	private pruneIfNeeded(now: number): void {
		if (this.buckets.size < this.maxBuckets) {
			return;
		}

		for (const [key, entry] of this.buckets.entries()) {
			const cutoff = now - entry.windowMs;
			const hasActive = entry.timestamps.some((ts) => ts > cutoff);
			if (!hasActive || now - entry.lastSeenAt > entry.windowMs) {
				this.buckets.delete(key);
			}
		}

		while (this.buckets.size >= this.maxBuckets) {
			const oldestKey = this.buckets.keys().next().value;
			if (!oldestKey) {
				break;
			}
			this.buckets.delete(oldestKey);
		}
	}

	/** Records one attempt against `key` and returns sliding-window quota status. */
	check(key: string, config: RateLimitConfig): RateLimitResult {
		const now = this.nowFn();
		const windowStart = now - config.windowMs;
		const existing = this.buckets.get(key);

		const recentTimestamps = existing ? existing.timestamps.filter((ts) => ts > windowStart) : [];

		if (!existing) {
			this.pruneIfNeeded(now);
		}

		if (recentTimestamps.length >= config.limit) {
			const oldestInWindow = recentTimestamps[0] ?? now;
			const resetAt = oldestInWindow + config.windowMs;
			const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

			this.buckets.set(key, {
				timestamps: recentTimestamps,
				windowMs: config.windowMs,
				lastSeenAt: now,
			});

			return {
				allowed: false,
				limit: config.limit,
				remaining: 0,
				resetAt,
				retryAfterSeconds,
			};
		}

		recentTimestamps.push(now);
		const oldestAfterInsert = recentTimestamps[0] ?? now;
		const resetAt = oldestAfterInsert + config.windowMs;

		this.buckets.delete(key);
		this.buckets.set(key, {
			timestamps: recentTimestamps,
			windowMs: config.windowMs,
			lastSeenAt: now,
		});

		return {
			allowed: true,
			limit: config.limit,
			remaining: Math.max(0, config.limit - recentTimestamps.length),
			resetAt,
			retryAfterSeconds: 0,
		};
	}

	/** Returns the number of currently tracked buckets. */
	get size(): number {
		return this.buckets.size;
	}

	/** Clears all rate-limit buckets. */
	clear(): void {
		this.buckets.clear();
	}
}

export const rateLimiter = new SlidingWindowRateLimiter();

/** Convenience wrapper checking the shared singleton rate limiter. */
export function checkRateLimit(key: string, config: RateLimitConfig): RateLimitResult {
	return rateLimiter.check(key, config);
}

/** Extracts the client IP address from standard proxy headers. */
export function getClientIp(request: Request): string {
	const forwardedFor = request.headers.get("x-forwarded-for");
	if (forwardedFor) {
		const firstIp = forwardedFor.split(",")[0]?.trim();
		if (firstIp) {
			return firstIp;
		}
	}

	const realIp = request.headers.get("x-real-ip")?.trim();
	if (realIp) {
		return realIp;
	}

	const cfIp = request.headers.get("cf-connecting-ip")?.trim();
	if (cfIp) {
		return cfIp;
	}

	return "unknown";
}

/** Builds a standardized HTTP 429 JSON response with rate-limit headers. */
export function rateLimitResponse(result: RateLimitResult): NextResponse {
	return NextResponse.json(
		{
			error: "Too many requests. Please try again later.",
			retryAfterSeconds: result.retryAfterSeconds,
		},
		{
			status: 429,
			headers: {
				"Retry-After": String(result.retryAfterSeconds),
				"X-RateLimit-Limit": String(result.limit),
				"X-RateLimit-Remaining": String(result.remaining),
				"X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
			},
		},
	);
}
