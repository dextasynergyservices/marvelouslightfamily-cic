import { desc, eq, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { Suspense } from "react";
import { type EventSummaryRow, EventsListClient } from "@/components/admin/events/EventsListClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { eventRegistrations, events } from "@/db/schema/events";
import { requireAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

export const metadata: Metadata = {
	title: "Events CMS | Admin",
};

async function AdminEventsContent() {
	const session = await requireAdminSession();
	let summaryRows: EventSummaryRow[] = [];

	if (hasLiveDatabaseUrl()) {
		const [eventRows, counts] = await Promise.all([
			db.select().from(events).orderBy(desc(events.startAt)),
			db
				.select({
					eventId: eventRegistrations.eventId,
					total: sql<number>`coalesce(sum(${eventRegistrations.attendeeCount}), 0)::int`,
				})
				.from(eventRegistrations)
				.where(eq(eventRegistrations.status, "confirmed"))
				.groupBy(eventRegistrations.eventId),
		]);
		const countMap = new Map(counts.map((c) => [c.eventId, Number(c.total ?? 0)]));
		summaryRows = eventRows.map((ev) => ({ ...ev, confirmedCount: countMap.get(ev.id) ?? 0 }));
	}

	return <EventsListClient initialEvents={summaryRows} role={session.user.role} />;
}

export default function AdminEventsPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminEventsContent />
		</Suspense>
	);
}
