import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { requireCloudinaryEnv } from "@/lib/env";

export const ALLOWED_CLOUDINARY_FOLDERS = [
	"mlfcic/hero",
	"mlfcic/services",
	"mlfcic/events",
	"mlfcic/blog",
	"mlfcic/programmes",
	"mlfcic/team",
	"mlfcic/partners",
	"mlfcic/attachments",
] as const;

export type CloudinaryFolder = (typeof ALLOWED_CLOUDINARY_FOLDERS)[number];

export const ALLOWED_IMAGE_MIMES = [
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/gif",
	"image/avif",
] as const;

export const ALLOWED_VIDEO_MIMES = ["video/mp4", "video/webm", "video/quicktime"] as const;

export const ALLOWED_DOCUMENT_MIMES = [
	"application/pdf",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	"text/csv",
	"text/plain",
] as const;

export const ALLOWED_ATTACHMENT_MIMES = [
	...ALLOWED_DOCUMENT_MIMES,
	"image/png",
	"image/jpeg",
	"image/webp",
	"image/gif",
] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export const signUploadRequestSchema = z.object({
	folder: z.enum(ALLOWED_CLOUDINARY_FOLDERS),
	mimeType: z.string().trim().min(1),
	bytes: z.number().int().positive(),
	resourceType: z.enum(["image", "video", "raw"]).optional(),
	publicId: z
		.string()
		.trim()
		.min(1)
		.max(120)
		.regex(
			/^[a-zA-Z0-9_-]+$/,
			"publicId may only contain letters, numbers, underscores, and hyphens",
		)
		.optional(),
});

export type SignUploadRequestInput = z.infer<typeof signUploadRequestSchema>;

export interface ValidatedUploadSpec {
	folder: CloudinaryFolder;
	mimeType: string;
	bytes: number;
	resourceType: "image" | "video" | "raw";
	maxBytes: number;
	publicId?: string;
}

export interface SignedCloudinaryUpload {
	signature: string;
	timestamp: number;
	cloudName: string;
	apiKey: string;
	folder: CloudinaryFolder;
	resourceType: "image" | "video" | "raw";
	maxBytes: number;
	publicId?: string;
}

export class CloudinaryValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "CloudinaryValidationError";
	}
}

function isOneOf(value: string, allowed: readonly string[]): boolean {
	return allowed.includes(value);
}

/** Validates requested upload folder, MIME type, resource type, and byte limit. */
export function validateUploadRequest(rawInput: SignUploadRequestInput): ValidatedUploadSpec {
	const parsed = signUploadRequestSchema.safeParse(rawInput);
	if (!parsed.success) {
		throw new CloudinaryValidationError(
			parsed.error.issues.map((issue) => issue.message).join("; "),
		);
	}

	const { folder, mimeType, bytes, resourceType: requestedResourceType, publicId } = parsed.data;
	const normalizedMime = mimeType.toLowerCase();

	if (folder === "mlfcic/attachments") {
		if (!isOneOf(normalizedMime, ALLOWED_ATTACHMENT_MIMES)) {
			throw new CloudinaryValidationError(`Unsupported attachment MIME type: ${normalizedMime}`);
		}
		const resolvedType: "image" | "raw" = isOneOf(normalizedMime, ALLOWED_IMAGE_MIMES)
			? "image"
			: "raw";
		if (requestedResourceType && requestedResourceType !== resolvedType) {
			throw new CloudinaryValidationError(
				`Resource type "${requestedResourceType}" does not match MIME type "${normalizedMime}"`,
			);
		}
		if (bytes > MAX_ATTACHMENT_BYTES) {
			throw new CloudinaryValidationError(
				`Attachment exceeds maximum size of ${MAX_ATTACHMENT_BYTES} bytes`,
			);
		}
		return {
			folder,
			mimeType: normalizedMime,
			bytes,
			resourceType: resolvedType,
			maxBytes: MAX_ATTACHMENT_BYTES,
			publicId,
		};
	}

	if (isOneOf(normalizedMime, ALLOWED_IMAGE_MIMES)) {
		if (requestedResourceType && requestedResourceType !== "image") {
			throw new CloudinaryValidationError(
				`Resource type "${requestedResourceType}" does not match image MIME type`,
			);
		}
		if (bytes > MAX_IMAGE_BYTES) {
			throw new CloudinaryValidationError(`Image exceeds maximum size of ${MAX_IMAGE_BYTES} bytes`);
		}
		return {
			folder,
			mimeType: normalizedMime,
			bytes,
			resourceType: "image",
			maxBytes: MAX_IMAGE_BYTES,
			publicId,
		};
	}

	if (isOneOf(normalizedMime, ALLOWED_VIDEO_MIMES)) {
		if (requestedResourceType && requestedResourceType !== "video") {
			throw new CloudinaryValidationError(
				`Resource type "${requestedResourceType}" does not match video MIME type`,
			);
		}
		if (bytes > MAX_VIDEO_BYTES) {
			throw new CloudinaryValidationError(`Video exceeds maximum size of ${MAX_VIDEO_BYTES} bytes`);
		}
		return {
			folder,
			mimeType: normalizedMime,
			bytes,
			resourceType: "video",
			maxBytes: MAX_VIDEO_BYTES,
			publicId,
		};
	}

	throw new CloudinaryValidationError(
		`MIME type "${normalizedMime}" is not allowed in folder "${folder}"`,
	);
}

/** Signs a direct Cloudinary upload request after validating folder, MIME type, and file size. */
export function signCloudinaryUpload(
	input: SignUploadRequestInput,
	credentials?: { cloudName: string; apiKey: string; apiSecret: string },
): SignedCloudinaryUpload {
	const validated = validateUploadRequest(input);
	const { cloudName, apiKey, apiSecret } = credentials ?? requireCloudinaryEnv();
	const timestamp = Math.floor(Date.now() / 1000);

	const paramsToSign: Record<string, string | number> = {
		folder: validated.folder,
		timestamp,
	};

	if (validated.publicId) {
		paramsToSign.public_id = validated.publicId;
	}

	const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

	return {
		signature,
		timestamp,
		cloudName,
		apiKey,
		folder: validated.folder,
		resourceType: validated.resourceType,
		maxBytes: validated.maxBytes,
		publicId: validated.publicId,
	};
}

/** Deletes an uploaded asset from Cloudinary by `publicId` and `resourceType`. */
export async function deleteCloudinaryAsset(
	publicId: string,
	resourceType: "image" | "video" | "raw" = "image",
): Promise<{ result: string }> {
	const { cloudName, apiKey, apiSecret } = requireCloudinaryEnv();
	cloudinary.config({
		cloud_name: cloudName,
		api_key: apiKey,
		api_secret: apiSecret,
		secure: true,
	});

	const response = (await cloudinary.uploader.destroy(publicId, {
		resource_type: resourceType,
		invalidate: true,
	})) as { result?: string };

	return {
		result: response.result ?? "unknown",
	};
}
