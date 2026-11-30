import { describe, expect, it } from "vitest";
import { signCloudinaryUpload, validateUploadRequest } from "@/lib/cloudinary";
import { verifySameOrigin } from "@/lib/security/csrf";

describe("CSRF same-origin & Cloudinary upload validation", () => {
	it("permits safe methods and matching same-origin POST requests, rejecting cross-origin", () => {
		const getReq = new Request("https://marvellouslightfamily.org.uk/api/health", {
			method: "GET",
		});
		expect(verifySameOrigin(getReq, "https://marvellouslightfamily.org.uk").ok).toBe(true);

		const sameOriginPost = new Request(
			"https://marvellouslightfamily.org.uk/api/admin/media/sign",
			{
				method: "POST",
				headers: { origin: "https://marvellouslightfamily.org.uk" },
			},
		);
		expect(verifySameOrigin(sameOriginPost, "https://marvellouslightfamily.org.uk").ok).toBe(true);

		const refererFallbackPost = new Request(
			"https://marvellouslightfamily.org.uk/api/admin/media/sign",
			{
				method: "POST",
				headers: { referer: "https://marvellouslightfamily.org.uk/admin/media" },
			},
		);
		expect(verifySameOrigin(refererFallbackPost, "https://marvellouslightfamily.org.uk").ok).toBe(
			true,
		);

		const crossOriginPost = new Request(
			"https://marvellouslightfamily.org.uk/api/admin/media/sign",
			{
				method: "POST",
				headers: { origin: "https://attacker.example" },
			},
		);
		expect(verifySameOrigin(crossOriginPost, "https://marvellouslightfamily.org.uk")).toEqual({
			ok: false,
			reason: "origin_mismatch",
		});

		const missingOriginPost = new Request(
			"https://marvellouslightfamily.org.uk/api/admin/media/sign",
			{
				method: "POST",
			},
		);
		expect(verifySameOrigin(missingOriginPost, "https://marvellouslightfamily.org.uk")).toEqual({
			ok: false,
			reason: "missing_origin_and_referer",
		});
	});

	it("validates Cloudinary folders, MIME types, byte limits, and produces upload signatures", () => {
		const validAttachment = validateUploadRequest({
			folder: "mlfcic/attachments",
			mimeType: "application/pdf",
			bytes: 1024 * 500,
		});
		expect(validAttachment.resourceType).toBe("raw");

		expect(() =>
			validateUploadRequest({
				folder: "mlfcic/blog",
				mimeType: "application/pdf",
				bytes: 1024,
			}),
		).toThrow();

		const signed = signCloudinaryUpload(
			{
				folder: "mlfcic/events",
				mimeType: "image/webp",
				bytes: 200_000,
			},
			{
				cloudName: "demo-cloud",
				apiKey: "demo-key",
				apiSecret: "demo-secret",
			},
		);
		expect(signed.cloudName).toBe("demo-cloud");
		expect(signed.resourceType).toBe("image");
		expect(signed.signature).toMatch(/^[a-f0-9]{40}$/);
	});
});
