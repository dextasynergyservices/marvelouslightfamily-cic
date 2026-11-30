/**
 * Resolves the application base URL from `NEXT_PUBLIC_APP_URL` (with localhost fallback)
 * so email links and previews automatically adapt per environment.
 */
export function getEmailAppUrl(overrideUrl?: string): string {
	const rawUrl = overrideUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
	return rawUrl.trim().replace(/\/+$/, "");
}

/** Builds an absolute email link by joining `getEmailAppUrl()` with a leading-slash path. */
export function buildEmailUrl(path: string, overrideUrl?: string): string {
	const baseUrl = getEmailAppUrl(overrideUrl);
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	return `${baseUrl}${normalizedPath}`;
}
