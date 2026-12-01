import { NextRequest } from "next/server";
import { render } from "react-email";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/queries/public", () => ({
	getPublishedPagesForSitemap: async () => [],
	getPublishedServices: async () => [],
	getPublishedProgrammes: async () => [],
	getPublishedEvents: async () => [],
	getPublishedBlogPosts: async () => ({ categories: [], posts: [] }),
}));

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import AdminInviteEmail from "@/emails/AdminInviteEmail";
import { proxy } from "@/proxy";

describe("Phase 10 Launch Readiness: SEO, Security Headers & Email Grammar", () => {
	it("robots() blocks admin, api, preview, and design-system while linking sitemap.xml", () => {
		const config = robots();
		const rule = Array.isArray(config.rules) ? config.rules[0] : config.rules;
		expect(rule.allow).toBe("/");
		expect(rule.disallow).toEqual(
			expect.arrayContaining(["/admin/", "/api/", "/preview/", "/design-system"]),
		);
		expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
	});

	it("sitemap() includes all public core/resource routes and excludes admin/preview routes", async () => {
		const entries = await sitemap();
		const urls = entries.map((e) => e.url);

		expect(urls.some((u) => u.endsWith("/about"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/services"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/programmes"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/events"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/blog"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/contact"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/safeguarding"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/privacy"))).toBe(true);
		expect(urls.some((u) => u.endsWith("/terms"))).toBe(true);
		expect(urls.some((u) => u.includes("/programmes/brilliant-minds-family-hub"))).toBe(true);
		expect(urls.some((u) => u.includes("/admin"))).toBe(false);
		expect(urls.some((u) => u.includes("/preview"))).toBe(false);
	});

	it("proxy() enforces PPR-compatible CSP without strict-dynamic nonces blocking hydration and protects /admin/*", () => {
		const unauthAdminReq = new NextRequest("http://localhost:3000/admin/pages");
		const redirectRes = proxy(unauthAdminReq);

		expect(redirectRes.status).toBe(307);
		expect(redirectRes.headers.get("location")).toContain("/admin/login");
		expect(redirectRes.headers.get("x-frame-options")).toBe("DENY");
		expect(redirectRes.headers.get("x-content-type-options")).toBe("nosniff");
		expect(redirectRes.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");

		const publicReq = new NextRequest("http://localhost:3000/");
		const okRes = proxy(publicReq);
		const csp = okRes.headers.get("content-security-policy") ?? "";
		const scriptDirective = csp
			.split(";")
			.map((d) => d.trim())
			.find((d) => d.startsWith("script-src "));

		expect(scriptDirective).toContain("'self'");
		expect(scriptDirective).toContain("'unsafe-inline'");
		expect(scriptDirective).not.toContain("'nonce-");
		expect(scriptDirective).not.toContain("'strict-dynamic'");
		expect(csp).toContain("object-src 'none'");
		expect(csp).toContain("frame-ancestors 'none'");
	});

	it("AdminInviteEmail uses correct grammar for editor vs admin roles", async () => {
		const editorText = await render(
			AdminInviteEmail({
				recipientEmail: "editor@example.org",
				invitedByName: "Director",
				role: "editor",
				inviteUrl: "http://localhost:3000/admin/invite/abc",
			}),
			{ plainText: true },
		);
		expect(editorText).toContain("as a Content Editor");

		const adminText = await render(
			AdminInviteEmail({
				recipientEmail: "admin@example.org",
				invitedByName: "Director",
				role: "admin",
				inviteUrl: "http://localhost:3000/admin/invite/xyz",
			}),
			{ plainText: true },
		);
		expect(adminText).toContain("as an Administrator");
	});
});
