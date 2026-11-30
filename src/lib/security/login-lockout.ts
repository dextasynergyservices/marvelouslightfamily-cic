import { eq } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema/security";

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

export interface LockoutStatus {
	locked: boolean;
	retryAfterSeconds: number;
	attemptsRemaining: number;
}

export interface FailedAttemptRecord {
	locked: boolean;
	attemptCount: number;
	lockedUntil: Date | null;
}

/** Builds a normalized composite lockout key combining email and client IP. */
export function normalizeLockoutKey(email: string, ip: string): string {
	return `${email.trim().toLowerCase()}::${ip.trim() || "unknown"}`;
}

/** Checks whether login attempts for `(email, ip)` are currently locked out. */
export async function checkLoginLockout(
	email: string,
	ip: string,
	now: Date = new Date(),
): Promise<LockoutStatus> {
	const key = normalizeLockoutKey(email, ip);
	const rows = await db.select().from(loginAttempts).where(eq(loginAttempts.key, key)).limit(1);
	const record = rows[0];

	if (!record) {
		return {
			locked: false,
			retryAfterSeconds: 0,
			attemptsRemaining: MAX_FAILED_ATTEMPTS,
		};
	}

	if (record.lockedUntil && record.lockedUntil.getTime() > now.getTime()) {
		const retryAfterSeconds = Math.max(
			1,
			Math.ceil((record.lockedUntil.getTime() - now.getTime()) / 1000),
		);
		return {
			locked: true,
			retryAfterSeconds,
			attemptsRemaining: 0,
		};
	}

	const isExpiredWindow = now.getTime() - record.lastAttemptAt.getTime() > LOCKOUT_WINDOW_MS;
	const activeCount = isExpiredWindow ? 0 : record.attemptCount;

	return {
		locked: false,
		retryAfterSeconds: 0,
		attemptsRemaining: Math.max(0, MAX_FAILED_ATTEMPTS - activeCount),
	};
}

/** Records a failed login attempt and locks the key for 15 minutes after 5 failures. */
export async function recordFailedLoginAttempt(
	email: string,
	ip: string,
	now: Date = new Date(),
): Promise<FailedAttemptRecord> {
	const key = normalizeLockoutKey(email, ip);
	const existing = await db.select().from(loginAttempts).where(eq(loginAttempts.key, key)).limit(1);

	const previous = existing[0];
	const isExpiredWindow =
		!previous || now.getTime() - previous.lastAttemptAt.getTime() > LOCKOUT_WINDOW_MS;
	const nextAttemptCount = isExpiredWindow ? 1 : previous.attemptCount + 1;
	const shouldLock = nextAttemptCount >= MAX_FAILED_ATTEMPTS;
	const lockedUntil = shouldLock ? new Date(now.getTime() + LOCKOUT_WINDOW_MS) : null;

	await db
		.insert(loginAttempts)
		.values({
			key,
			attemptCount: nextAttemptCount,
			lockedUntil,
			lastAttemptAt: now,
		})
		.onConflictDoUpdate({
			target: loginAttempts.key,
			set: {
				attemptCount: nextAttemptCount,
				lockedUntil,
				lastAttemptAt: now,
			},
		});

	return {
		locked: shouldLock,
		attemptCount: nextAttemptCount,
		lockedUntil,
	};
}

/** Clears stored failed login attempts after a successful authentication. */
export async function clearLoginAttempts(email: string, ip: string): Promise<void> {
	const key = normalizeLockoutKey(email, ip);
	await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
}
