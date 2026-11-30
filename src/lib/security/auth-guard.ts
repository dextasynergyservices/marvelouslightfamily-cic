import { headers } from "next/headers";
import { db } from "@/db";
import { auditLogs } from "@/db/schema/security";
import { auth } from "@/lib/auth";

export type AdminRole = "admin" | "editor";

export interface AdminSessionUser {
	id: string;
	email: string;
	name: string;
	role: AdminRole;
	isActive: boolean;
}

export interface AdminSession {
	user: AdminSessionUser;
	sessionId: string;
}

export class AuthGuardError extends Error {
	readonly status: 401 | 403;

	constructor(status: 401 | 403, message: string) {
		super(message);
		this.name = "AuthGuardError";
		this.status = status;
	}
}

function isAdminRole(role: unknown): role is AdminRole {
	return role === "admin" || role === "editor";
}

/**
 * Resolves the live Better Auth session from request headers and verifies
 * that the staff account is active with an `admin` or `editor` role.
 */
export async function getAdminSession(requestHeaders?: Headers): Promise<AdminSession | null> {
	const resolvedHeaders = requestHeaders ?? (await headers());
	const result = await auth.api.getSession({ headers: resolvedHeaders });

	if (!result?.session || !result?.user) {
		return null;
	}

	const rawUser = result.user as {
		id: string;
		email: string;
		name: string;
		role?: unknown;
		isActive?: unknown;
	};

	if (rawUser.isActive !== true || !isAdminRole(rawUser.role)) {
		return null;
	}

	return {
		sessionId: result.session.id,
		user: {
			id: rawUser.id,
			email: rawUser.email,
			name: rawUser.name,
			role: rawUser.role,
			isActive: rawUser.isActive,
		},
	};
}

/**
 * Requires an active authenticated staff session (`admin` or `editor`).
 * Throws `AuthGuardError(401)` if unauthenticated or deactivated.
 */
export async function requireAdminSession(requestHeaders?: Headers): Promise<AdminSession> {
	const session = await getAdminSession(requestHeaders);
	if (!session) {
		throw new AuthGuardError(401, "Authentication required");
	}
	return session;
}

/**
 * Requires an authenticated staff session satisfying the specified role.
 * Throws `AuthGuardError(401)` if unauthenticated, or `AuthGuardError(403)` if insufficient role.
 */
export async function requireRole(
	requiredRole: AdminRole,
	requestHeaders?: Headers,
): Promise<AdminSession> {
	const session = await requireAdminSession(requestHeaders);
	if (requiredRole === "admin" && session.user.role !== "admin") {
		throw new AuthGuardError(403, "Administrator role required");
	}
	return session;
}

export interface AuditEventInput {
	actorUserId?: string | null;
	actorEmail: string;
	action: string;
	entityType: string;
	entityId?: string | null;
	metadata?: Record<string, unknown> | null;
	ipAddress?: string | null;
}

/** Records a structured admin/security action into `audit_logs`. */
export async function logAuditEvent(input: AuditEventInput): Promise<void> {
	await db.insert(auditLogs).values({
		actorUserId: input.actorUserId ?? null,
		actorEmail: input.actorEmail,
		action: input.action,
		entityType: input.entityType,
		entityId: input.entityId ?? null,
		metadataJson: input.metadata ?? null,
		ipAddress: input.ipAddress ?? null,
	});
}
