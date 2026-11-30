import { describe, expect, it } from "vitest";
import {
	parseClientEnv,
	parseServerEnv,
	requireBrevoEnv,
	requireCloudinaryEnv,
	requireRecaptchaEnv,
} from "@/lib/env";
import { cn } from "@/lib/utils";

const VALID_SERVER_ENV: Record<string, string> = {
	NODE_ENV: "test",
	NEXT_PUBLIC_APP_URL: "http://localhost:3000",
	DATABASE_URL: "postgresql://user:pass@ep-demo.eu-west-2.aws.neon.tech/db?sslmode=require",
	BETTER_AUTH_SECRET: "a-very-secure-32-plus-character-secret-key",
	BETTER_AUTH_URL: "http://localhost:3000",
	EMAIL_FROM_NAME: "Marvellous Light Family CIC",
	EMAIL_FROM_ADDRESS: "no-reply@marvellouslightfamily.org.uk",
	ADMIN_NOTIFICATION_EMAIL: "marvellouslightfamilycic@gmail.com",
};

describe("Phase 0 Foundation Smoke Tests", () => {
	it("parses valid server env and defaults EMAIL_PROVIDER to brevo", () => {
		const parsed = parseServerEnv(VALID_SERVER_ENV);
		expect(parsed.EMAIL_PROVIDER).toBe("brevo");
		expect(parsed.DATABASE_URL).toContain("postgresql://");
		expect(parsed.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
	});

	it("parses client env with default localhost URL when omitted", () => {
		const parsed = parseClientEnv({});
		expect(parsed.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
		expect(parsed.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME).toBeUndefined();
	});

	it("rejects missing or non-postgres DATABASE_URL", () => {
		expect(() =>
			parseServerEnv({
				...VALID_SERVER_ENV,
				DATABASE_URL: "mysql://localhost:3306/db",
			}),
		).toThrow(/DATABASE_URL/i);
	});

	it("rejects BETTER_AUTH_SECRET shorter than 32 characters", () => {
		expect(() =>
			parseServerEnv({
				...VALID_SERVER_ENV,
				BETTER_AUTH_SECRET: "too-short-secret",
			}),
		).toThrow(/BETTER_AUTH_SECRET/i);
	});

	it("throws descriptive errors when Cloudinary, Brevo, or reCAPTCHA secrets are unset", () => {
		expect(() => requireCloudinaryEnv(VALID_SERVER_ENV)).toThrow(/Cloudinary/i);
		expect(() => requireBrevoEnv(VALID_SERVER_ENV)).toThrow(/Brevo/i);
		expect(() => requireRecaptchaEnv(VALID_SERVER_ENV)).toThrow(/reCAPTCHA/i);
	});

	it("returns typed feature credentials when Cloudinary, Brevo, and reCAPTCHA keys are present", () => {
		const fullEnv = {
			...VALID_SERVER_ENV,
			NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "mlfcic-cloud",
			NEXT_PUBLIC_CLOUDINARY_API_KEY: "1234567890",
			CLOUDINARY_API_SECRET: "cloudinary-secret",
			BREVO_API_KEY: "xkeysib-test",
			NEXT_PUBLIC_RECAPTCHA_SITE_KEY: "site-key",
			RECAPTCHA_SECRET_KEY: "secret-key",
		};

		expect(requireCloudinaryEnv(fullEnv).cloudName).toBe("mlfcic-cloud");
		expect(requireBrevoEnv(fullEnv).apiKey).toBe("xkeysib-test");
		expect(requireRecaptchaEnv(fullEnv).secretKey).toBe("secret-key");
	});

	it("merges Tailwind classes cleanly via cn()", () => {
		expect(cn("px-4 py-2 text-sm", "px-6 text-base")).toBe("py-2 px-6 text-base");
	});
});
