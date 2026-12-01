import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { mediaAssets } from "@/db/schema/cms";
import { createMediaAssetSchema } from "@/lib/admin/media";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const { searchParams } = new URL(request.url);
		const folder = searchParams.get("folder")?.trim();

		const rows = folder
			? await db
					.select()
					.from(mediaAssets)
					.where(eq(mediaAssets.folder, folder))
					.orderBy(desc(mediaAssets.createdAt))
			: await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));

		return NextResponse.json({ assets: rows }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load media library." }, { status: 500 });
	}
}

export async function POST(request: Request): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);

		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = createMediaAssetSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid media asset payload." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [inserted] = await db
			.insert(mediaAssets)
			.values({
				publicId: input.publicId,
				secureUrl: input.secureUrl,
				resourceType: input.resourceType,
				format: input.format ?? null,
				width: input.width ?? null,
				height: input.height ?? null,
				bytes: input.bytes,
				folder: input.folder,
				altText: input.altText,
				caption: input.caption ?? null,
				uploadedBy: session.user.id,
			})
			.returning();

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "media.create",
			entityType: "media_assets",
			entityId: inserted?.id ?? null,
			metadata: { folder: input.folder, publicId: input.publicId },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true, asset: inserted }, { status: 201 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to save media asset." }, { status: 500 });
	}
}

export async function DELETE(request: Request): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);

		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { searchParams } = new URL(request.url);
		const id = searchParams.get("id")?.trim();
		if (!id) {
			return NextResponse.json({ error: "Asset ID is required." }, { status: 400 });
		}

		const [asset] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
		if (!asset) {
			return NextResponse.json({ error: "Asset not found." }, { status: 404 });
		}

		try {
			await deleteCloudinaryAsset(asset.publicId, asset.resourceType);
		} catch {
			// Continue DB cleanup if Cloudinary env is absent or remote asset was already deleted
		}

		await db.delete(mediaAssets).where(eq(mediaAssets.id, id));

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "media.delete",
			entityType: "media_assets",
			entityId: id,
			metadata: { publicId: asset.publicId },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete media asset." }, { status: 500 });
	}
}
