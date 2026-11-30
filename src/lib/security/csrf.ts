import { getClientEnv } from "@/lib/env";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface CsrfVerificationResult {
	ok: boolean;
	reason?: string;
}

function parseUrlOrigin(raw: string | null): URL | null {
	if (!raw) {
		return null;
	}
	try {
		return new URL(raw);
	} catch {
		return null;
	}
}

/**
 * Verifies same-origin CSRF protection for mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`)
 * by validating `Origin` (or `Referer` fallback) against `NEXT_PUBLIC_APP_URL` or request host.
 */
export function verifySameOrigin(request: Request, allowedAppUrl?: string): CsrfVerificationResult {
	if (SAFE_METHODS.has(request.method.toUpperCase())) {
		return { ok: true };
	}

	const targetUrl = allowedAppUrl ?? getClientEnv().NEXT_PUBLIC_APP_URL;
	const expectedOriginUrl = parseUrlOrigin(targetUrl);
	if (!expectedOriginUrl) {
		return { ok: false, reason: "invalid_configured_app_url" };
	}

	const originHeader = request.headers.get("origin");
	const refererHeader = request.headers.get("referer");
	const hostHeader = request.headers.get("host");

	const sourceUrl = parseUrlOrigin(originHeader) ?? parseUrlOrigin(refererHeader);
	if (!sourceUrl) {
		return { ok: false, reason: "missing_origin_and_referer" };
	}

	if (sourceUrl.origin === expectedOriginUrl.origin) {
		return { ok: true };
	}

	if (
		hostHeader &&
		sourceUrl.host === hostHeader &&
		(sourceUrl.protocol === "http:" || sourceUrl.protocol === "https:")
	) {
		return { ok: true };
	}

	return {
		ok: false,
		reason: originHeader ? "origin_mismatch" : "referer_mismatch",
	};
}
