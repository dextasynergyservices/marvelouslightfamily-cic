const RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

export interface RecaptchaVerificationResult {
	ok: boolean;
	score: number;
	action?: string;
	reason?:
		| "missing_token"
		| "missing_secret"
		| "network_error"
		| "verification_failed"
		| "action_mismatch"
		| "low_score";
	errorCodes?: string[];
}

export interface VerifyRecaptchaOptions {
	minScore?: number;
	remoteIp?: string;
	secretKey?: string;
	fetchFn?: typeof fetch;
}

interface SiteVerifyPayload {
	success?: boolean;
	score?: number;
	action?: string;
	"error-codes"?: string[];
}

/** Returns true if a hidden anti-spam honeypot field was filled in by a bot. */
export function isHoneypotTriggered(value: unknown): boolean {
	return typeof value === "string" && value.trim().length > 0;
}

/**
 * Verifies a Google reCAPTCHA v3 token against Google's `siteverify` endpoint,
 * enforcing action matching and minimum score threshold (default `0.5`).
 */
export async function verifyRecaptchaToken(
	token: string | null | undefined,
	expectedAction: string,
	options: VerifyRecaptchaOptions = {},
): Promise<RecaptchaVerificationResult> {
	const minScore = options.minScore ?? 0.5;
	const trimmedToken = typeof token === "string" ? token.trim() : "";

	if (!trimmedToken) {
		return {
			ok: false,
			score: 0,
			reason: "missing_token",
		};
	}

	const secretKey = options.secretKey ?? process.env.RECAPTCHA_SECRET_KEY;
	if (!secretKey || secretKey.trim().length === 0) {
		return {
			ok: false,
			score: 0,
			reason: "missing_secret",
		};
	}

	const params = new URLSearchParams({
		secret: secretKey,
		response: trimmedToken,
	});

	if (options.remoteIp && options.remoteIp !== "unknown") {
		params.set("remoteip", options.remoteIp);
	}

	const fetchImpl = options.fetchFn ?? fetch;

	try {
		const response = await fetchImpl(RECAPTCHA_VERIFY_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body: params.toString(),
		});

		if (!response.ok) {
			return {
				ok: false,
				score: 0,
				reason: "network_error",
			};
		}

		const data = (await response.json()) as SiteVerifyPayload;
		const score = typeof data.score === "number" ? data.score : 0;

		if (data.success !== true) {
			return {
				ok: false,
				score,
				action: data.action,
				reason: "verification_failed",
				errorCodes: data["error-codes"],
			};
		}

		if (data.action !== expectedAction) {
			return {
				ok: false,
				score,
				action: data.action,
				reason: "action_mismatch",
			};
		}

		if (score < minScore) {
			return {
				ok: false,
				score,
				action: data.action,
				reason: "low_score",
			};
		}

		return {
			ok: true,
			score,
			action: data.action,
		};
	} catch {
		return {
			ok: false,
			score: 0,
			reason: "network_error",
		};
	}
}
