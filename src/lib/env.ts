import { z } from "zod";

const optionalNonEmptyString = z.preprocess(
	(value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
	z.string().min(1).optional(),
);

export const clientEnvSchema = z.object({
	NEXT_PUBLIC_APP_URL: z
		.string()
		.url("NEXT_PUBLIC_APP_URL must be a valid URL")
		.default("http://localhost:3000"),
	NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: optionalNonEmptyString,
	NEXT_PUBLIC_CLOUDINARY_API_KEY: optionalNonEmptyString,
	NEXT_PUBLIC_RECAPTCHA_SITE_KEY: optionalNonEmptyString,
});

export const serverEnvSchema = clientEnvSchema.extend({
	NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
	DATABASE_URL: z
		.string()
		.min(1, "DATABASE_URL is required")
		.refine(
			(value) => value.startsWith("postgres://") || value.startsWith("postgresql://"),
			"DATABASE_URL must be a PostgreSQL connection string",
		),
	BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters long"),
	BETTER_AUTH_URL: z
		.string()
		.url("BETTER_AUTH_URL must be a valid URL")
		.default("http://localhost:3000"),
	EMAIL_PROVIDER: z.enum(["brevo"]).default("brevo"),
	EMAIL_FROM_NAME: z.string().min(1).default("Marvellous Light Family CIC"),
	EMAIL_FROM_ADDRESS: z
		.string()
		.email("EMAIL_FROM_ADDRESS must be a valid email address")
		.default("no-reply@marvellouslightfamily.org.uk"),
	ADMIN_NOTIFICATION_EMAIL: z
		.string()
		.email("ADMIN_NOTIFICATION_EMAIL must be a valid email address")
		.default("marvellouslightfamilycic@gmail.com"),
	CLOUDINARY_API_SECRET: optionalNonEmptyString,
	BREVO_API_KEY: optionalNonEmptyString,
	RECAPTCHA_SECRET_KEY: optionalNonEmptyString,
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function formatZodIssues(issues: z.core.$ZodIssue[]): string {
	return issues.map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`).join("; ");
}

/** Validates public `NEXT_PUBLIC_*` environment variables. */
export function parseClientEnv(raw: Record<string, string | undefined>): ClientEnv {
	const result = clientEnvSchema.safeParse({
		NEXT_PUBLIC_APP_URL: raw.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
		NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: raw.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
		NEXT_PUBLIC_CLOUDINARY_API_KEY: raw.NEXT_PUBLIC_CLOUDINARY_API_KEY,
		NEXT_PUBLIC_RECAPTCHA_SITE_KEY: raw.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
	});

	if (!result.success) {
		throw new Error(
			`Invalid client environment configuration: ${formatZodIssues(result.error.issues)}`,
		);
	}

	return result.data;
}

/** Validates all server-side and public environment variables. */
export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
	const result = serverEnvSchema.safeParse({
		...raw,
		NEXT_PUBLIC_APP_URL: raw.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
		BETTER_AUTH_URL: raw.BETTER_AUTH_URL || raw.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
	});

	if (!result.success) {
		throw new Error(
			`Invalid server environment configuration: ${formatZodIssues(result.error.issues)}`,
		);
	}

	return result.data;
}

let cachedClientEnv: ClientEnv | undefined;
let cachedServerEnv: ServerEnv | undefined;

/** Returns lazily validated public client environment values. */
export function getClientEnv(): ClientEnv {
	if (!cachedClientEnv) {
		cachedClientEnv = parseClientEnv({
			NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
			NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
			NEXT_PUBLIC_CLOUDINARY_API_KEY: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
			NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
		});
	}

	return cachedClientEnv;
}

/** Returns lazily validated server environment values (server-only). */
export function getServerEnv(): ServerEnv {
	if (typeof window !== "undefined") {
		throw new Error("getServerEnv() must never be called from client components");
	}

	if (!cachedServerEnv) {
		cachedServerEnv = parseServerEnv(process.env);
	}

	return cachedServerEnv;
}

/** Ensures Cloudinary signed upload credentials are present before use. */
export function requireCloudinaryEnv(raw: Record<string, string | undefined> = process.env): {
	cloudName: string;
	apiKey: string;
	apiSecret: string;
} {
	const env = parseServerEnv(raw);
	if (
		!env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
		!env.NEXT_PUBLIC_CLOUDINARY_API_KEY ||
		!env.CLOUDINARY_API_SECRET
	) {
		throw new Error(
			"Missing Cloudinary configuration: NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required.",
		);
	}

	return {
		cloudName: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
		apiKey: env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
		apiSecret: env.CLOUDINARY_API_SECRET,
	};
}

/** Ensures Brevo transactional email API credentials are present before sending. */
export function requireBrevoEnv(raw: Record<string, string | undefined> = process.env): {
	apiKey: string;
	fromName: string;
	fromAddress: string;
	adminNotificationEmail: string;
} {
	const env = parseServerEnv(raw);
	if (!env.BREVO_API_KEY) {
		throw new Error("Missing Brevo configuration: BREVO_API_KEY is required.");
	}

	return {
		apiKey: env.BREVO_API_KEY,
		fromName: env.EMAIL_FROM_NAME,
		fromAddress: env.EMAIL_FROM_ADDRESS,
		adminNotificationEmail: env.ADMIN_NOTIFICATION_EMAIL,
	};
}

/** Ensures Google reCAPTCHA v3 server verification credentials are present before verifying. */
export function requireRecaptchaEnv(raw: Record<string, string | undefined> = process.env): {
	siteKey: string;
	secretKey: string;
} {
	const env = parseServerEnv(raw);
	if (!env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || !env.RECAPTCHA_SECRET_KEY) {
		throw new Error(
			"Missing reCAPTCHA v3 configuration: NEXT_PUBLIC_RECAPTCHA_SITE_KEY and RECAPTCHA_SECRET_KEY are required.",
		);
	}

	return {
		siteKey: env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
		secretKey: env.RECAPTCHA_SECRET_KEY,
	};
}
