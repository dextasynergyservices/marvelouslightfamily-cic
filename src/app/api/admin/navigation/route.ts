import { NextResponse } from "next/server";
import { db } from "@/db";
import { navigationConfig } from "@/db/schema/cms";
import { updateNavigationSchema } from "@/lib/admin/settings";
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
		const rows = await db.select().from(navigationConfig);
		return NextResponse.json(
			{ configs: Object.fromEntries(rows.map((r) => [r.key, r])) },
			{ status: 200 },
		);
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json(
			{ error: "Unable to load navigation configuration." },
			{ status: 500 },
		);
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

		const parsed = updateNavigationSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Please check your navigation entries." },
				{ status: 400 },
			);
		}

		const data = parsed.data;
		await Promise.all([
			db
				.insert(navigationConfig)
				.values({
					key: "header",
					itemsJson: data.headerItems,
					ctaLabel: data.ctaLabel,
					ctaHref: data.ctaHref,
				})
				.onConflictDoUpdate({
					target: navigationConfig.key,
					set: {
						itemsJson: data.headerItems,
						ctaLabel: data.ctaLabel,
						ctaHref: data.ctaHref,
					},
				}),
			db
				.insert(navigationConfig)
				.values({
					key: "services_megamenu",
					itemsJson: [],
					megamenuHeaderJson: data.servicesHeader,
				})
				.onConflictDoUpdate({
					target: navigationConfig.key,
					set: {
						megamenuHeaderJson: data.servicesHeader,
					},
				}),
			db
				.insert(navigationConfig)
				.values({
					key: "resources_megamenu",
					itemsJson: [],
					megamenuHeaderJson: data.resourcesHeader,
					resourceCardsJson: data.resourceCards,
				})
				.onConflictDoUpdate({
					target: navigationConfig.key,
					set: {
						megamenuHeaderJson: data.resourcesHeader,
						resourceCardsJson: data.resourceCards,
					},
				}),
			db
				.insert(navigationConfig)
				.values({
					key: "footer",
					itemsJson: [],
					footerColumnsJson: data.footerColumns,
				})
				.onConflictDoUpdate({
					target: navigationConfig.key,
					set: {
						footerColumnsJson: data.footerColumns,
					},
				}),
		]);

		invalidateCacheTags([CACHE_TAGS.navigation]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "navigation.update",
			entityType: "navigation_config",
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to save navigation." }, { status: 500 });
	}
}
