import { and, asc, eq, notInArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, getPoolDb } from "@/db";
import { programmes } from "@/db/schema/content";
import { programmeFormFields } from "@/db/schema/events";
import { saveFormFieldsSchema } from "@/lib/admin/cms-validators";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import { getClientIp } from "@/lib/rate-limit";
import { AuthGuardError, logAuditEvent, requireAdminSession } from "@/lib/security/auth-guard";
import { verifySameOrigin } from "@/lib/security/csrf";

interface RouteContext {
	params: Promise<{ id: string }>;
}

export async function PUT(request: Request, context: RouteContext): Promise<NextResponse> {
	try {
		const session = await requireAdminSession(request.headers);
		const csrf = verifySameOrigin(request);
		if (!csrf.ok) {
			return NextResponse.json({ error: "Forbidden: invalid request origin" }, { status: 403 });
		}

		const { id } = await context.params;
		const [programme] = await db
			.select({ id: programmes.id, slug: programmes.slug })
			.from(programmes)
			.where(eq(programmes.id, id))
			.limit(1);
		if (!programme) {
			return NextResponse.json({ error: "Programme not found." }, { status: 404 });
		}

		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
		}

		const parsed = saveFormFieldsSchema.safeParse(rawBody);
		if (!parsed.success) {
			return NextResponse.json(
				{ error: parsed.error.issues[0]?.message ?? "Invalid form fields payload." },
				{ status: 400 },
			);
		}

		const inputFields = parsed.data.fields;
		const existingRows = await db
			.select({ id: programmeFormFields.id })
			.from(programmeFormFields)
			.where(eq(programmeFormFields.programmeId, id));
		const existingIds = new Set(existingRows.map((r) => r.id));
		const keepIds = inputFields
			.map((f) => f.id)
			.filter((fid): fid is string => Boolean(fid && existingIds.has(fid)));

		const updatedFields = await getPoolDb().transaction(async (tx) => {
			if (keepIds.length > 0) {
				await tx
					.delete(programmeFormFields)
					.where(
						and(
							eq(programmeFormFields.programmeId, id),
							notInArray(programmeFormFields.id, keepIds),
						),
					);
			} else {
				await tx.delete(programmeFormFields).where(eq(programmeFormFields.programmeId, id));
			}

			for (const [index, field] of inputFields.entries()) {
				const values = {
					fieldKey: field.fieldKey,
					label: field.label,
					fieldType: field.fieldType,
					placeholder: field.placeholder || null,
					helperText: field.helperText || null,
					optionsJson: field.optionsJson ?? null,
					validationJson: field.validationJson ?? null,
					isRequired: field.isRequired,
					sortOrder: index,
				};

				if (field.id && existingIds.has(field.id)) {
					await tx
						.update(programmeFormFields)
						.set(values)
						.where(
							and(eq(programmeFormFields.id, field.id), eq(programmeFormFields.programmeId, id)),
						);
				} else {
					await tx.insert(programmeFormFields).values({
						programmeId: id,
						...values,
					});
				}
			}

			return tx
				.select()
				.from(programmeFormFields)
				.where(eq(programmeFormFields.programmeId, id))
				.orderBy(asc(programmeFormFields.sortOrder));
		});

		invalidateCacheTags([CACHE_TAGS.programmes, CACHE_TAGS.programme(programme.slug)]);

		await logAuditEvent({
			actorUserId: session.user.id,
			actorEmail: session.user.email,
			action: "programme.fields_update",
			entityType: "programme",
			entityId: id,
			metadata: { fieldCount: updatedFields.length },
			ipAddress: getClientIp(request),
		});

		return NextResponse.json({ fields: updatedFields }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to save programme form fields." }, { status: 500 });
	}
}
