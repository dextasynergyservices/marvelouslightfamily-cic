import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

const BUILD_FALLBACK_SECRET = "build-time-placeholder-secret-at-least-32-chars";

function resolveAuthSecret(): string {
	const secret = process.env.BETTER_AUTH_SECRET;
	if (secret && secret.length >= 32) {
		return secret;
	}

	if (process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV === "test") {
		return BUILD_FALLBACK_SECRET;
	}

	throw new Error("BETTER_AUTH_SECRET (>= 32 characters) is required for Better Auth.");
}

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema,
	}),
	secret: resolveAuthSecret(),
	baseURL:
		process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
	emailAndPassword: {
		enabled: true,
		disableSignUp: true,
	},
	user: {
		additionalFields: {
			role: {
				type: "string",
				defaultValue: "editor",
				input: false,
			},
			isActive: {
				type: "boolean",
				defaultValue: true,
				input: false,
			},
		},
	},
	session: {
		expiresIn: 60 * 60 * 24 * 7, // 7 days
		updateAge: 60 * 60 * 24, // Throttle DB session-expiry writes to at most once every 24h
		cookieCache: {
			enabled: true,
			maxAge: 600, // 10-minute signed cookie cache avoids DB reads on admin navigations
		},
	},
	advanced: {
		useSecureCookies: process.env.NODE_ENV === "production",
	},
	plugins: [nextCookies()],
});

export type AuthInstance = typeof auth;
