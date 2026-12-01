import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const SESSION_COOKIE_NAMES = [
	"better-auth.session_token",
	"__Secure-better-auth.session_token",
] as const;

const PUBLIC_ADMIN_PATHS = ["/admin/setup", "/admin/login"] as const;

function isPublicAdminPath(pathname: string): boolean {
	if (PUBLIC_ADMIN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
		return true;
	}
	return pathname.startsWith("/admin/invite/");
}

function hasSessionCookie(request: NextRequest): boolean {
	return SESSION_COOKIE_NAMES.some((cookieName) => {
		const value = request.cookies.get(cookieName)?.value;
		return typeof value === "string" && value.trim().length > 0;
	});
}

function buildContentSecurityPolicy(nonce: string, isProduction: boolean): string {
	const scriptSrc = [
		"'self'",
		`'nonce-${nonce}'`,
		"'strict-dynamic'",
		"https://www.google.com/recaptcha/",
		"https://www.gstatic.com/recaptcha/",
	];

	if (!isProduction) {
		scriptSrc.push("'unsafe-eval'");
	}

	const directives = [
		"default-src 'self'",
		`script-src ${scriptSrc.join(" ")}`,
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' blob: data: https://res.cloudinary.com",
		"media-src 'self' https://res.cloudinary.com",
		"font-src 'self' data:",
		"connect-src 'self' https://api.cloudinary.com https://res.cloudinary.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/",
		"frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/",
		"object-src 'none'",
		"base-uri 'self'",
		"form-action 'self'",
		"frame-ancestors 'none'",
	];

	if (isProduction) {
		directives.push("upgrade-insecure-requests");
	}

	return directives.join("; ");
}

function applySecurityHeaders(
	response: NextResponse,
	cspHeader: string,
	isProduction: boolean,
): NextResponse {
	response.headers.set("Content-Security-Policy", cspHeader);
	response.headers.set("X-Frame-Options", "DENY");
	response.headers.set("X-Content-Type-Options", "nosniff");
	response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	response.headers.set(
		"Permissions-Policy",
		"camera=(), microphone=(), geolocation=(), interest-cohort=()",
	);

	if (isProduction) {
		response.headers.set(
			"Strict-Transport-Security",
			"max-age=63072000; includeSubDomains; preload",
		);
	}

	return response;
}

/**
 * Next.js 16 network boundary: attaches per-request CSP nonces, strict security headers,
 * and a fast cookie check redirecting unauthenticated `/admin/*` requests to `/admin/login`.
 */
export function proxy(request: NextRequest): NextResponse {
	const { pathname, search } = request.nextUrl;
	const isProduction = process.env.NODE_ENV === "production";
	const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
	const cspHeader = buildContentSecurityPolicy(nonce, isProduction);

	if (pathname.startsWith("/admin") && !isPublicAdminPath(pathname) && !hasSessionCookie(request)) {
		const loginUrl = new URL("/admin/login", request.url);
		const nextPath = search ? `${pathname}${search}` : pathname;
		loginUrl.searchParams.set("next", nextPath);
		const redirectResponse = NextResponse.redirect(loginUrl);
		return applySecurityHeaders(redirectResponse, cspHeader, isProduction);
	}

	const requestHeaders = new Headers(request.headers);
	requestHeaders.set("x-nonce", nonce);
	requestHeaders.set("Content-Security-Policy", cspHeader);

	const response = NextResponse.next({
		request: {
			headers: requestHeaders,
		},
	});

	return applySecurityHeaders(response, cspHeader, isProduction);
}

export const config = {
	matcher: [
		"/((?!_next/static|_next/image|favicon.ico|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|css|js|map)$).*)",
	],
};
