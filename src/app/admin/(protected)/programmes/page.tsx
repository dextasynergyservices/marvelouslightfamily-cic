import { asc, eq, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
	type ProgrammeSummaryRow,
	ProgrammesListClient,
} from "@/components/admin/programmes/ProgrammesListClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { programmes } from "@/db/schema/content";
import { programmeRegistrations } from "@/db/schema/events";
import { requireAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

export const metadata: Metadata = {
	title: "Programmes CMS | Admin",
};

async function AdminProgrammesContent() {
	const session = await requireAdminSession();
	let summaryRows: ProgrammeSummaryRow[] = [];

	if (hasLiveDatabaseUrl()) {
		const [progRows, counts] = await Promise.all([
			db.select().from(programmes).orderBy(asc(programmes.sortOrder), asc(programmes.title)),
			db
				.select({
					programmeId: programmeRegistrations.programmeId,
					total: sql<number>`coalesce(sum(${programmeRegistrations.attendeeCount}), 0)::int`,
				})
				.from(programmeRegistrations)
				.where(eq(programmeRegistrations.status, "confirmed"))
				.groupBy(programmeRegistrations.programmeId),
		]);
		const countMap = new Map(counts.map((c) => [c.programmeId, Number(c.total ?? 0)]));
		summaryRows = progRows.map((p) => ({ ...p, confirmedCount: countMap.get(p.id) ?? 0 }));
	}

	return <ProgrammesListClient initialProgrammes={summaryRows} role={session.user.role} />;
}

export default function AdminProgrammesPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminProgrammesContent />
		</Suspense>
	);
}
