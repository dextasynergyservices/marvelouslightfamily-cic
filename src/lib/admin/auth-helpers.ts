import { createHash } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, getPoolDb, hasLiveDatabaseUrl } from "@/db";
import { account, staffInvitations, type UserRole, user } from "@/db/schema/auth";
import { auth } from "@/lib/auth";
import {
	checkRateLimit,
	getClientIp,
	RATE_LIMIT_PRESETS,
	rateLimitResponse,
} from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { logAuditEvent } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";
import {
	checkLoginLockout,
	clearLoginAttempts,
	recordFailedLoginAttempt,
} from "@/lib/security/login-lockout";

export const adminSetupSchema = z.object({
	name: z.string().trim().min(2, "Please enter your full name").max(100),
	email: z.string().trim().email("Please enter a valid work email").max(200),
	password: z
		.string()
		.min(10, "Password must be at least 10 characters")
		.max(128, "Password must be 128 characters or fewer"),
	recaptchaToken: z.string().optional(),
});

export const adminLoginSchema = z.object({
	email: z.string().trim().email("Please enter a valid email address").max(200),
	password: z.string().min(1, "Password is required").max(128),
	recaptchaToken: z.string().optional(),
});

export const acceptInviteSchema = z.object({
	token: z.string().trim().min(16, "Invalid invitation token").max(256),
	name: z.string().trim().min(2, "Please enter your full name").max(100),
	password: z
		.string()
		.min(10, "Password must be at least 10 characters")
		.max(128, "Password must be 128 characters or fewer"),
	recaptchaToken: z.string().optional(),
});

export function hashInviteToken(token: string): string {
	return createHash("sha256").update(token.trim()).digest("hex");
}

/** Counts registered admin/editor accounts safely (returns 1 during static CI builds without DB). */
export async function getAdminUserCount(): Promise<number> {
	if (!hasLiveDatabaseUrl()) {
		return 1;
	}
	try {
		const [row] = await db.select({ count: sql<number>`count(*)::int` }).from(user);
		return Number(row?.count ?? 0);
	} catch {
		return 1;
	}
}

/** Validates a raw invitation token for display on `/admin/invite/[token]`. */
export async function findPendingInvitationByToken(rawToken: string) {
	if (!hasLiveDatabaseUrl()) {
		return null;
	}
	const tokenHash = hashInviteToken(rawToken);
	const now = new Date();
	const [row] = await db
		.select()
		.from(staffInvitations)
		.where(
			and(
				eq(staffInvitations.tokenHash, tokenHash),
				isNull(staffInvitations.acceptedAt),
				gt(staffInvitations.expiresAt, now),
			),
		)
		.limit(1);

	return row ?? null;
}

export interface AdminSetupDeps {
	checkRateLimitFn?: typeof checkRateLimit;
	verifySameOriginFn?: typeof verifySameOrigin;
	verifyRecaptchaFn?: (
		token: string | null | undefined,
		remoteIp: string,
	) => Promise<{ ok: boolean }>;
	createFirstAdminInTx?: (input: { name: string; email: string; password: string }) => Promise<{
		created: boolean;
		userId?: string;
	}>;
	logAuditFn?: typeof logAuditEvent;
}

async function defaultCreateFirstAdmin(input: {
	name: string;
	email: string;
	password: string;
}): Promise<{ created: boolean; userId?: string }> {
	const poolDb = getPoolDb();
	const passwordHash = await hashPassword(input.password);
	const normalizedEmail = input.email.trim().toLowerCase();

	return poolDb.transaction(async (tx) => {
		const countResult = await tx.select({ count: sql<number>`count(*)::int` }).from(user);
		if (Number(countResult[0]?.count ?? 0) > 0) {
			return { created: false };
		}

		const userId = crypto.randomUUID();
		await tx.insert(user).values({
			id: userId,
			name: input.name.trim(),
			email: normalizedEmail,
			emailVerified: true,
			role: "admin",
			isActive: true,
		});

		await tx.insert(account).values({
			id: crypto.randomUUID(),
			accountId: userId,
			providerId: "credential",
			userId,
			password: passwordHash,
		});

		return { created: true, userId };
	});
}

/**
 * One-time atomic initial Admin account setup.
 * Permanently returns `403` once at least one user exists in `"user"`.
 */
export async function handleAdminSetupPost(
	request: Request,
	deps: AdminSetupDeps = {},
): Promise<NextResponse> {
	const ip = getClientIp(request);
	const rate = (deps.checkRateLimitFn ?? checkRateLimit)(
		`admin_setup:${ip}`,
		RATE_LIMIT_PRESETS.admin_login,
	);
	if (!rate.allowed) {
		return rateLimitResponse(rate);
	}

	const csrf = (deps.verifySameOriginFn ?? verifySameOrigin)(request);
	if (!csrf.ok) {
		return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
	}

	let rawBody: unknown;
	try {
		rawBody = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
	}

	const parsed = adminSetupSchema.safeParse(rawBody);
	if (!parsed.success) {
		return NextResponse.json(
			{ error: parsed.error.issues[0]?.message ?? "Invalid setup form entries." },
			{ status: 400 },
		);
	}

	const recaptchaConfigured = Boolean(process.env.RECAPTCHA_SECRET_KEY?.trim());
	if (deps.verifyRecaptchaFn || recaptchaConfigured) {
		const captcha = await (
			deps.verifyRecaptchaFn ??
			((t, remoteIp) => verifyRecaptchaToken(t, "admin_setup", { remoteIp }))
		)(parsed.data.recaptchaToken, ip);

		if (!captcha.ok) {
			return NextResponse.json(
				{ error: "Security check failed. Please refresh and try again." },
				{ status: 403 },
			);
		}
	}

	const result = await (deps.createFirstAdminInTx ?? defaultCreateFirstAdmin)(parsed.data);
	if (!result.created) {
		return NextResponse.json(
			{ error: "Initial admin setup is already complete. Please sign in instead." },
			{ status: 403 },
		);
	}

	await (deps.logAuditFn ?? logAuditEvent)({
		actorUserId: result.userId ?? null,
		actorEmail: parsed.data.email.trim().toLowerCase(),
		action: "admin.initial_setup",
		entityType: "user",
		entityId: result.userId ?? null,
		ipAddress: ip,
	});

	return NextResponse.json({ ok: true }, { status: 201 });
}

/**
 * Staff email + password sign-in with sliding-window rate limit, DB lockout tracking,
 * reCAPTCHA v3, active-status verification, and Better Auth session cookie issuance.
 */
export async function handleAdminLoginPost(request: Request): Promise<NextResponse> {
	const ip = getClientIp(request);
	const rate = checkRateLimit(`admin_login:${ip}`, RATE_LIMIT_PRESETS.admin_login);
	if (!rate.allowed) {
		return rateLimitResponse(rate);
	}

	const csrf = verifySameOrigin(request);
	if (!csrf.ok) {
		return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
	}

	let rawBody: unknown;
	try {
		rawBody = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
	}

	const parsed = adminLoginSchema.safeParse(rawBody);
	if (!parsed.success) {
		return NextResponse.json(
			{ error: parsed.error.issues[0]?.message ?? "Please enter your email and password." },
			{ status: 400 },
		);
	}

	const normalizedEmail = parsed.data.email.trim().toLowerCase();
	const lockout = await checkLoginLockout(normalizedEmail, ip);
	if (lockout.locked) {
		return NextResponse.json(
			{
				error: `Too many failed sign-in attempts. Try again in ${Math.ceil(lockout.retryAfterSeconds / 60)} minute(s).`,
			},
			{ status: 429 },
		);
	}

	const recaptchaConfigured = Boolean(process.env.RECAPTCHA_SECRET_KEY?.trim());
	if (recaptchaConfigured) {
		const captcha = await verifyRecaptchaToken(parsed.data.recaptchaToken, "admin_login", {
			remoteIp: ip,
		});
		if (!captcha.ok) {
			return NextResponse.json(
				{ error: "Security check failed. Please refresh and try again." },
				{ status: 403 },
			);
		}
	}

	const [staffRow] = await db
		.select({ id: user.id, role: user.role, isActive: user.isActive })
		.from(user)
		.where(eq(user.email, normalizedEmail))
		.limit(1);

	if (staffRow && !staffRow.isActive) {
		return NextResponse.json(
			{ error: "This staff account is deactivated. Contact an administrator." },
			{ status: 403 },
		);
	}

	try {
		const authResponse = await auth.api.signInEmail({
			body: {
				email: normalizedEmail,
				password: parsed.data.password,
			},
			headers: request.headers,
			asResponse: true,
		});

		if (!authResponse.ok) {
			const failed = await recordFailedLoginAttempt(normalizedEmail, ip);
			return NextResponse.json(
				{
					error: failed.locked
						? "Account temporarily locked for 15 minutes after too many failed attempts."
						: `Invalid email or password (${Math.max(0, 5 - failed.attemptCount)} attempts remaining).`,
				},
				{ status: failed.locked ? 429 : 401 },
			);
		}

		await clearLoginAttempts(normalizedEmail, ip);
		await logAuditEvent({
			actorUserId: staffRow?.id ?? null,
			actorEmail: normalizedEmail,
			action: "admin.login",
			entityType: "session",
			ipAddress: ip,
		});

		const response = NextResponse.json({ ok: true }, { status: 200 });
		const setCookieHeader = authResponse.headers.getSetCookie?.() ?? [];
		if (setCookieHeader.length > 0) {
			for (const cookie of setCookieHeader) {
				response.headers.append("Set-Cookie", cookie);
			}
		} else {
			const singleCookie = authResponse.headers.get("set-cookie");
			if (singleCookie) {
				response.headers.set("Set-Cookie", singleCookie);
			}
		}
		return response;
	} catch {
		const failed = await recordFailedLoginAttempt(normalizedEmail, ip);
		return NextResponse.json(
			{
				error: failed.locked
					? "Account temporarily locked for 15 minutes after too many failed attempts."
					: "Invalid email or password.",
			},
			{ status: failed.locked ? 429 : 401 },
		);
	}
}

/** Accepts a single-use staff invitation token, creates the Better Auth account, and marks accepted. */
export async function handleAcceptInvitePost(request: Request): Promise<NextResponse> {
	const ip = getClientIp(request);
	const rate = checkRateLimit(`admin_invite:${ip}`, RATE_LIMIT_PRESETS.admin_login);
	if (!rate.allowed) {
		return rateLimitResponse(rate);
	}

	const csrf = verifySameOrigin(request);
	if (!csrf.ok) {
		return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
	}

	let rawBody: unknown;
	try {
		rawBody = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
	}

	const parsed = acceptInviteSchema.safeParse(rawBody);
	if (!parsed.success) {
		return NextResponse.json(
			{ error: parsed.error.issues[0]?.message ?? "Please check your details." },
			{ status: 400 },
		);
	}

	const recaptchaConfigured = Boolean(process.env.RECAPTCHA_SECRET_KEY?.trim());
	if (recaptchaConfigured) {
		const captcha = await verifyRecaptchaToken(parsed.data.recaptchaToken, "admin_accept_invite", {
			remoteIp: ip,
		});
		if (!captcha.ok) {
			return NextResponse.json(
				{ error: "Security check failed. Please refresh and try again." },
				{ status: 403 },
			);
		}
	}

	const tokenHash = hashInviteToken(parsed.data.token);
	const passwordHash = await hashPassword(parsed.data.password);
	const poolDb = getPoolDb();

	const outcome = await poolDb.transaction(async (tx) => {
		const now = new Date();
		const [invite] = await tx
			.select()
			.from(staffInvitations)
			.where(
				and(
					eq(staffInvitations.tokenHash, tokenHash),
					isNull(staffInvitations.acceptedAt),
					gt(staffInvitations.expiresAt, now),
				),
			)
			.limit(1);

		if (!invite) {
			return { ok: false as const, error: "Invitation link is invalid or has expired." };
		}

		const normalizedEmail = invite.email.trim().toLowerCase();
		const [existingUser] = await tx
			.select({ id: user.id })
			.from(user)
			.where(eq(user.email, normalizedEmail))
			.limit(1);

		if (existingUser) {
			return { ok: false as const, error: "An account already exists for this email address." };
		}

		const userId = crypto.randomUUID();
		await tx.insert(user).values({
			id: userId,
			name: parsed.data.name.trim(),
			email: normalizedEmail,
			emailVerified: true,
			role: invite.role as UserRole,
			isActive: true,
		});

		await tx.insert(account).values({
			id: crypto.randomUUID(),
			accountId: userId,
			providerId: "credential",
			userId,
			password: passwordHash,
		});

		await tx
			.update(staffInvitations)
			.set({ acceptedAt: now })
			.where(eq(staffInvitations.id, invite.id));

		return { ok: true as const, userId, email: normalizedEmail, role: invite.role };
	});

	if (!outcome.ok) {
		return NextResponse.json({ error: outcome.error }, { status: 400 });
	}

	await logAuditEvent({
		actorUserId: outcome.userId,
		actorEmail: outcome.email,
		action: "admin.accept_invitation",
		entityType: "user",
		entityId: outcome.userId,
		metadata: { role: outcome.role },
		ipAddress: ip,
	});

	return NextResponse.json({ ok: true, email: outcome.email }, { status: 200 });
}
