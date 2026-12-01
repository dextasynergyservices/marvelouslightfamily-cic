import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { programmes } from "@/db/schema/content";
import { programmeInputSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const rows = await db
			.select()
			.from(programmes)
			.orderBy(asc(programmes.sortOrder), asc(programmes.title));
		return NextResponse.json({ programmes: rows }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load programmes." }, { status: 500 });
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

		const parsed = programmeInputSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid programme payload." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [conflict] = await db
			.select({ id: programmes.id })
			.from(programmes)
			.where(eq(programmes.slug, input.slug))
			.limit(1);

		if (conflict) {
			return NextResponse.json(
				{ error: `Programme slug "/programmes/${input.slug}" already exists.` },
				{ status: 409 },
			);
		}

		const [created] = await db
			.insert(programmes)
			.values({
				slug: input.slug,
				title: input.title,
				eyebrow: input.eyebrow,
				tagline: input.tagline,
				ageRange: input.ageRange,
				scheduleText: input.scheduleText,
				venueText: input.venueText,
				summary: input.summary,
				sanitizedHtml: sanitizeRichHtml(input.sanitizedHtml),
				sensoryAccessNotes: input.sensoryAccessNotes || null,
				coverImageUrl: input.coverImageUrl || null,
				coverImageAlt: input.coverImageAlt || null,
				highlightsJson: input.highlightsJson,
				isFeatured: input.isFeatured,
				registrationEnabled: input.registrationEnabled,
				capacity: input.capacity ?? null,
				waitlistEnabled: input.waitlistEnabled,
				registrationOpensAt: input.registrationOpensAt ? new Date(input.registrationOpensAt) : null,
				registrationClosesAt: input.registrationClosesAt
					? new Date(input.registrationClosesAt)
					: null,
				confirmationMessage: input.confirmationMessage || null,
				confirmationEmailNote: input.confirmationEmailNote || null,
				status: input.status,
				sortOrder: input.sortOrder,
				seoTitle: input.seoTitle || input.title,
				seoDescription: input.seoDescription || input.summary,
			})
			.returning();

		invalidateCacheTags([CACHE_TAGS.programmes, CACHE_TAGS.programme(created.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "programme.create",
			entityType: "programme",
			entityId: created.id,
			metadata: { slug: created.slug },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ programme: created }, { status: 201 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to create programme." }, { status: 500 });
	}
}
