import { asc, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProgrammeWorkspaceClient } from "@/components/admin/programmes/ProgrammeWorkspaceClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { programmes } from "@/db/schema/content";
import { programmeFormFields, programmeRegistrations } from "@/db/schema/events";
import AdminProtectedLoading from "../../loading";

export const metadata: Metadata = {
	title: "Programme Workspace | Admin",
};

async function AdminProgrammeWorkspaceContent({ params }: { params: Promise<{ id: string }> }) {
	if (!hasLiveDatabaseUrl()) {
		notFound();
	}

	const { id } = await params;
	const [programme] = await db.select().from(programmes).where(eq(programmes.id, id)).limit(1);
	if (!programme) {
		notFound();
	}

	const [fields, registrations] = await Promise.all([
		db
			.select()
			.from(programmeFormFields)
			.where(eq(programmeFormFields.programmeId, id))
			.orderBy(asc(programmeFormFields.sortOrder)),
		db
			.select()
			.from(programmeRegistrations)
			.where(eq(programmeRegistrations.programmeId, id))
			.orderBy(desc(programmeRegistrations.submittedAt)),
	]);

	return (
		<ProgrammeWorkspaceClient
			initialProgramme={programme}
			initialFields={fields}
			initialRegistrations={registrations.map((r) => ({
				id: r.id,
				registrationCode: r.registrationCode,
				primaryName: r.primaryName,
				primaryEmail: r.primaryEmail,
				primaryPhone: r.primaryPhone,
				attendeeCount: r.attendeeCount,
				answersJson: r.answersJson,
				status: r.status,
				submittedAt: r.submittedAt.toISOString(),
			}))}
		/>
	);
}

export default function AdminProgrammeWorkspacePage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminProgrammeWorkspaceContent params={params} />
		</Suspense>
	);
}
