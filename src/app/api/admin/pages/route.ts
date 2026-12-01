import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, getPoolDb } from "@/db";
import { pageSections, pages } from "@/db/schema/cms";
import { createCustomPageSchema, getAdminPagesList } from "@/lib/admin/pages";
import { getSectionMeta } from "@/lib/admin/section-catalog";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const list = await getAdminPagesList();
		return NextResponse.json({ pages: list }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load pages." }, { status: 500 });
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

		const parsed = createCustomPageSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid page details." },
				{ status: 400 },
			);
		}

		const input = parsed.data;
		const [existing] = await db
			.select({ id: pages.id })
			.from(pages)
			.where(eq(pages.slug, input.slug))
			.limit(1);

		if (existing) {
			return NextResponse.json(
				{ error: `A page with slug "/${input.slug}" already exists.` },
				{ status: 409 },
			);
		}

		const initialContent = getSectionMeta("rich_text_block")?.createDefaultContent() ?? {
			sectionType: "rich_text_block" as const,
			eyebrow: "Information",
			heading: input.title,
			sanitizedHtml: `<p>Welcome to ${input.title}.</p>`,
		};

		const createdPage = await getPoolDb().transaction(async (tx) => {
			const [inserted] = await tx
				.insert(pages)
				.values({
					slug: input.slug,
					title: input.title,
					pageType: "custom",
					status: "draft",
					seoTitle: input.seoTitle || input.title,
					seoDescription: input.seoDescription || null,
					ogImageUrl: input.ogImageUrl || null,
					updatedBy: session.user.id,
				})
				.returning();

			await tx.insert(pageSections).values({
				pageId: inserted.id,
				sectionKey: "rich_text_block",
				sectionType: "rich_text_block",
				sortOrder: 0,
				isVisible: true,
				status: "draft",
				draftContentJson: initialContent as unknown as Record<string, unknown>,
				publishedContentJson: {},
				updatedBy: session.user.id,
			});

			return inserted;
		});

		invalidateCacheTags([CACHE_TAGS.pages]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "page.create",
			entityType: "page",
			entityId: createdPage.slug,
			metadata: { title: createdPage.title, pageType: createdPage.pageType },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ page: createdPage }, { status: 201 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to create custom page." }, { status: 500 });
	}
}
