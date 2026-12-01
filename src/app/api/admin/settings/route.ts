import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { siteSettings } from "@/db/schema/cms";
import { SEED_SITE_SETTINGS } from "@/db/seed-data";
import { updateSiteSettingsSchema } from "@/lib/admin/settings";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import {
	AuthGuardError,
	logAuditEvent,
	requireAdminSession,
	requireRole,
} from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const [row] = await db
			.select()
			.from(siteSettings)
			.where(eq(siteSettings.id, "default"))
			.limit(1);

		return NextResponse.json({ settings: row ?? SEED_SITE_SETTINGS }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load site settings." }, { status: 500 });
	}
}

export async function PUT(request: Request): Promise<NextResponse> {
	try {
		const session = await requireRole("admin", request.headers);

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

		const parsed = updateSiteSettingsSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Please check your settings entries." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		await db
			.insert(siteSettings)
			.values({
				id: "default",
				siteName: input.siteName,
				tagline: input.tagline,
				logoUrl: input.logoUrl ?? null,
				logoAlt: input.logoAlt,
				faviconUrl: input.faviconUrl ?? null,
				contactPhone: input.contactPhone,
				contactEmail: input.contactEmail,
				venueName: input.venueName,
				venueAddress: input.venueAddress,
				openingHours: input.openingHours,
				lotteryAttributionText: input.lotteryAttributionText,
				lotteryLogoUrl: input.lotteryLogoUrl ?? null,
				themeTokensJson: input.themeTokensJson,
				motionDefaultsJson: input.motionDefaultsJson,
				announcementBarJson: input.announcementBarJson,
				socialLinksJson: SEED_SITE_SETTINGS.socialLinksJson,
				seoDefaultsJson: input.seoDefaultsJson,
				updatedBy: session.user.id,
			})
			.onConflictDoUpdate({
				target: siteSettings.id,
				set: {
					siteName: input.siteName,
					tagline: input.tagline,
					logoUrl: input.logoUrl ?? null,
					logoAlt: input.logoAlt,
					faviconUrl: input.faviconUrl ?? null,
					contactPhone: input.contactPhone,
					contactEmail: input.contactEmail,
					venueName: input.venueName,
					venueAddress: input.venueAddress,
					openingHours: input.openingHours,
					lotteryAttributionText: input.lotteryAttributionText,
					lotteryLogoUrl: input.lotteryLogoUrl ?? null,
					themeTokensJson: input.themeTokensJson,
					motionDefaultsJson: input.motionDefaultsJson,
					announcementBarJson: input.announcementBarJson,
					seoDefaultsJson: input.seoDefaultsJson,
					updatedBy: session.user.id,
				},
			});

		invalidateCacheTags([CACHE_TAGS.siteSettings]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "settings.update",
			entityType: "site_settings",
			entityId: "default",
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to save settings." }, { status: 500 });
	}
}
