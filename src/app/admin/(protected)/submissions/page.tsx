import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
	type SubmissionRow,
	SubmissionsInboxClient,
} from "@/components/admin/submissions/SubmissionsInboxClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { contactSubmissions } from "@/db/schema/events";
import { requireAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

export const metadata: Metadata = {
	title: "Submissions Inbox | Admin",
};

async function AdminSubmissionsContent() {
	const [session, rows] = await Promise.all([
		requireAdminSession(),
		hasLiveDatabaseUrl()
			? db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.submittedAt))
			: Promise.resolve([]),
	]);

	const serialized: SubmissionRow[] = rows.map((row) => ({
		...row,
		submittedAt: row.submittedAt.toISOString(),
	}));

	return <SubmissionsInboxClient initialSubmissions={serialized} role={session.user.role} />;
}

export default function AdminSubmissionsPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminSubmissionsContent />
		</Suspense>
	);
}
