import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getPoolDb } from "@/db";
import { pageSections, pages } from "@/db/schema/cms";
import { getAdminPageStudioBySlug, sanitizeSectionDraftContent } from "@/lib/admin/pages";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";
import { pageSectionContentSchema } from "@/lib/validators/sections";

interface RouteContext {
	params: Promise<{ pageKey: string }>;
}

export async function POST(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);

		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { pageKey } = await context.params;
		const studio = await getAdminPageStudioBySlug(pageKey);
		if (!studio) {
			return NextResponse.json({ error: "Page not found." }, { status: 404 });
		}

		const validatedSections: Array<{ id: string; sanitizedDraft: Record<string, unknown> }> = [];
		for (const section of studio.sections) {
			const parsed = pageSectionContentSchema.safeParse(section.draftContentJson);
			if (!parsed.success) {
				return NextResponse.json(
					{
						error: `Section "${section.sectionKey}" contains invalid content and cannot be published.`,
						issues: parsed.error.issues,
					},
					{ status: 400 },
				);
			}
			const cleanContent = sanitizeSectionDraftContent(parsed.data);
			validatedSections.push({
				id: section.id,
				sanitizedDraft: cleanContent as unknown as Record<string, unknown>,
			});
		}

		const publishedAt = new Date();

		await getPoolDb().transaction(async (tx) => {
			for (const sec of validatedSections) {
				await tx
					.update(pageSections)
					.set({
						draftContentJson: sec.sanitizedDraft,
						publishedContentJson: sec.sanitizedDraft,
						status: "published",
						updatedBy: session.user.id,
					})
					.where(eq(pageSections.id, sec.id));
			}

			await tx
				.update(pages)
				.set({
					status: "published",
					publishedAt,
					updatedBy: session.user.id,
				})
				.where(eq(pages.id, studio.page.id));
		});

		invalidateCacheTags([CACHE_TAGS.pages, CACHE_TAGS.page(pageKey)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "page.publish",
			entityType: "page",
			entityId: pageKey,
			metadata: { sectionCount: validatedSections.length },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ ok: true, publishedAt: publishedAt.toISOString() }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to publish page changes." }, { status: 500 });
	}
}
