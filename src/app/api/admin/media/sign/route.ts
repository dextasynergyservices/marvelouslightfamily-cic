import { NextResponse } from "next/server";
import {
	CloudinaryValidationError,
	signCloudinaryUpload,
	signUploadRequestSchema,
} from "@/lib/cloudinary";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

/**
 * Generates an authenticated, folder- and MIME-restricted Cloudinary upload signature
 * for Admin CMS media uploads and email broadcast attachments.
 */
export async function POST(request: Request): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);

		const csrfCheck = verifySameOrigin(request);
		if (!csrfCheck.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = signUploadRequestSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{
					error: "Invalid upload signature request",
					details: parsed.error.issues.map((issue) => ({
						path: issue.path.join("."),
						message: issue.message,
					})),
				},
				{ status: 400 },
			);
		}

		const signed = signCloudinaryUpload(parsed.data);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "media.sign_upload",
			entityType: "media",
			entityId: signed.publicId ?? signed.folder,
			metadata: {
				folder: signed.folder,
				resourceType: signed.resourceType,
				mimeType: parsed.data.mimeType,
				bytes: parsed.data.bytes,
			},
			ipAddress: getClientIp(request),
		});

		return NextResponse.json(signed, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		if (error instanceof CloudinaryValidationError) {
			return NextResponse.json({ error: error.message }, { status: 400 });
		}
		if (error instanceof Error && error.message.includes("Missing Cloudinary configuration")) {
			return NextResponse.json(
				{ error: "Cloudinary media uploads are not configured on this server." },
				{ status: 503 },
			);
		}

		return NextResponse.json({ error: "Unable to sign upload request." }, { status: 500 });
	}
}
