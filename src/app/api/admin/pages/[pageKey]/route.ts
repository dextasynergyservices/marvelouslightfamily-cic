import { and, asc, eq, notInArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getPoolDb } from "@/db";
import { pageSections, pages } from "@/db/schema/cms";
import {
	getAdminPageStudioBySlug,
	sanitizeSectionDraftContent,
	savePageDraftSchema,
} from "@/lib/admin/pages";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import {
	AuthGuardError,
	logAuditEvent,
	requireAdminSession,
	requireRole,
} from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

interface RouteContext {
	params: Promise<{ pageKey: string }>;
}

export async function GET(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const { pageKey } = await context.params;
		const studio = await getAdminPageStudioBySlug(pageKey);

		if (!studio) {
			return NextResponse.json({ error: "Page not found." }, { status: 404 });
		}

		return NextResponse.json(studio, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load page studio." }, { status: 500 });
	}
}

export async function PUT(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);

		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { pageKey } = await context.params;
		const existing = await getAdminPageStudioBySlug(pageKey);
		if (!existing) {
			return NextResponse.json({ error: "Page not found." }, { status: 404 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = savePageDraftSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{
					error: parsed.error.issues[0]?.message ?? "Invalid page section payload.",
					issues: parsed.error.issues,
				},
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const sanitizedSections = input.sections.map((section, index) => ({
			...section,
			sortOrder: index,
			draftContentJson: sanitizeSectionDraftContent(section.draftContentJson),
		}));

		const existingIds = new Set(existing.sections.map((s) => s.id));
		const keepIds = sanitizedSections
			.map((s) => s.id)
			.filter((id): id is string => Boolean(id && existingIds.has(id)));

		const result = await getPoolDb().transaction(async (tx) => {
			const [updatedPage] = await tx
				.update(pages)
				.set({
					title: input.title,
					seoTitle: input.seoTitle || null,
					seoDescription: input.seoDescription || null,
					ogImageUrl: input.ogImageUrl || null,
					updatedBy: session.user.id,
				})
				.where(eq(pages.id, existing.page.id))
				.returning();

			if (keepIds.length > 0) {
				await tx
					.delete(pageSections)
					.where(
						and(eq(pageSections.pageId, existing.page.id), notInArray(pageSections.id, keepIds)),
					);
			} else {
				await tx.delete(pageSections).where(eq(pageSections.pageId, existing.page.id));
			}

			for (const sec of sanitizedSections) {
				const draftRecord = sec.draftContentJson as unknown as Record<string, unknown>;
				if (sec.id && existingIds.has(sec.id)) {
					// Strictly mutate draft fields only; keep publishedContentJson untouched.
					await tx
						.update(pageSections)
						.set({
							sectionKey: sec.sectionKey,
							sectionType: sec.draftContentJson.sectionType,
							sortOrder: sec.sortOrder,
							isVisible: sec.isVisible,
							draftContentJson: draftRecord,
							updatedBy: session.user.id,
						})
						.where(and(eq(pageSections.id, sec.id), eq(pageSections.pageId, existing.page.id)));
				} else {
					await tx.insert(pageSections).values({
						pageId: existing.page.id,
						sectionKey: sec.sectionKey,
						sectionType: sec.draftContentJson.sectionType,
						sortOrder: sec.sortOrder,
						isVisible: sec.isVisible,
						status: "draft",
						draftContentJson: draftRecord,
						publishedContentJson: {},
						updatedBy: session.user.id,
					});
				}
			}

			const updatedSections = await tx
				.select()
				.from(pageSections)
				.where(eq(pageSections.pageId, existing.page.id))
				.orderBy(asc(pageSections.sortOrder));

			return { page: updatedPage, sections: updatedSections };
		});

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "page.draft_save",
			entityType: "page",
			entityId: pageKey,
			metadata: { sectionCount: sanitizedSections.length },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json(result, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to save page draft." }, { status: 500 });
	}
}

export async function DELETE(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireRole("admin", request.headers);

		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { pageKey } = await context.params;
		const existing = await getAdminPageStudioBySlug(pageKey);
		if (!existing) {
			return NextResponse.json({ error: "Page not found." }, { status: 404 });
		}

		if (existing.page.pageType !== "custom") {
			return NextResponse.json(
				{ error: "System and legal pages cannot be deleted." },
				{ status: 400 },
			);
		}

		await getPoolDb().transaction(async (tx) => {
			await tx.delete(pages).where(eq(pages.id, existing.page.id));
		});

		invalidateCacheTags([CACHE_TAGS.pages, CACHE_TAGS.page(pageKey)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "page.delete",
			entityType: "page",
			entityId: pageKey,
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to delete custom page." }, { status: 500 });
	}
}
