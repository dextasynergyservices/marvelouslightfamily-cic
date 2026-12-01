import { asc, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventWorkspaceClient } from "@/components/admin/events/EventWorkspaceClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { eventFormFields, eventRegistrations, events } from "@/db/schema/events";
import AdminProtectedLoading from "../../loading";

export const metadata: Metadata = {
	title: "Event Workspace | Admin",
};

async function AdminEventWorkspaceContent({ params }: { params: Promise<{ id: string }> }) {
	if (!hasLiveDatabaseUrl()) {
		notFound();
	}

	const { id } = await params;
	const [eventRow] = await db.select().from(events).where(eq(events.id, id)).limit(1);
	if (!eventRow) {
		notFound();
	}

	const [fields, registrations] = await Promise.all([
		db
			.select()
			.from(eventFormFields)
			.where(eq(eventFormFields.eventId, id))
			.orderBy(asc(eventFormFields.sortOrder)),
		db
			.select()
			.from(eventRegistrations)
			.where(eq(eventRegistrations.eventId, id))
			.orderBy(desc(eventRegistrations.submittedAt)),
	]);

	return (
		<EventWorkspaceClient
			initialEvent={eventRow}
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

export default function AdminEventWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminEventWorkspaceContent params={params} />
		</Suspense>
	);
}
