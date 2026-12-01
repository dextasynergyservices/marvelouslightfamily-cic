import { desc, eq, gte, sql } from "drizzle-orm";
import { db, hasLiveDatabaseUrl } from "@/db";
import {
	blogPosts,
	contactSubmissions,
	eventRegistrations,
	events,
	mediaAssets,
	pages,
	programmeRegistrations,
	programmes,
	services,
} from "@/db/schema";
import { auditLogs } from "@/db/schema/security";

export interface MonthlyMetricBucket {
	monthKey: string;
	monthLabel: string;
	eventRegistrations: number;
	programmeRegistrations: number;
	enquiries: number;
}

export interface CapacityUtilizationItem {
	id: string;
	kind: "Programme" | "Event";
	title: string;
	confirmedSeats: number;
	capacity: number | null;
	fillPct: number;
	href: string;
}

export interface AdminDashboardData {
	kpis: {
		publishedPages: number;
		publishedServices: number;
		publishedPosts: number;
		activeProgrammes: number;
		upcomingEvents: number;
		programmeCapacityFillPct: number;
		newEnquiries: number;
		mediaCount: number;
	};
	analytics: {
		monthlyHistogram: MonthlyMetricBucket[];
		registrationStatus: {
			confirmed: number;
			attended: number;
			waitlisted: number;
			cancelled: number;
			totalAttendees: number;
		};
		enquiryByType: {
			parent_carer: number;
			volunteer: number;
			school_partner: number;
			general: number;
		};
		capacityItems: CapacityUtilizationItem[];
	};
	recentRegistrations: {
		id: string;
		kind: "Event" | "Programme";
		registrationCode: string;
		primaryName: string;
		primaryEmail: string;
		status: string;
		attendeeCount: number;
		submittedAt: string;
	}[];
	recentAuditLogs: {
		id: string;
		actorEmail: string;
		action: string;
		entityType: string;
		createdAt: string;
	}[];
}

const MONTH_FORMATTER = new Intl.DateTimeFormat("en-GB", { month: "short" });

function buildSixMonthBuckets(now = new Date()): MonthlyMetricBucket[] {
	const buckets: MonthlyMetricBucket[] = [];
	for (let offset = 5; offset >= 0; offset -= 1) {
		const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
		const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
		buckets.push({
			monthKey: key,
			monthLabel: MONTH_FORMATTER.format(date),
			eventRegistrations: 0,
			programmeRegistrations: 0,
			enquiries: 0,
		});
	}
	return buckets;
}

function toMonthKey(dateValue: Date | string): string {
	const d = new Date(dateValue);
	return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
	if (!hasLiveDatabaseUrl()) {
		return {
			kpis: {
				publishedPages: 10,
				publishedServices: 7,
				publishedPosts: 1,
				activeProgrammes: 1,
				upcomingEvents: 2,
				programmeCapacityFillPct: 0,
				newEnquiries: 0,
				mediaCount: 0,
			},
			analytics: {
				monthlyHistogram: [],
				registrationStatus: {
					confirmed: 0,
					attended: 0,
					waitlisted: 0,
					cancelled: 0,
					totalAttendees: 0,
				},
				enquiryByType: {
					parent_carer: 0,
					volunteer: 0,
					school_partner: 0,
					general: 0,
				},
				capacityItems: [],
			},
			recentRegistrations: [],
			recentAuditLogs: [],
		};
	}

	const defaultHistogram = buildSixMonthBuckets(new Date());

	const sixMonthsAgo = new Date();
	sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5, 1);
	sixMonthsAgo.setUTCHours(0, 0, 0, 0);

	const [
		pagesCount,
		servicesCount,
		postsCount,
		progRows,
		eventRows,
		newEnquiriesCount,
		mediaCount,
		allEvtRegs,
		allProgRegs,
		allEnquiries,
		recentEvtRegs,
		recentProgRegs,
		recentLogs,
	] = await Promise.all([
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(pages)
			.where(eq(pages.status, "published")),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(services)
			.where(eq(services.status, "published")),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(blogPosts)
			.where(eq(blogPosts.status, "published")),
		db
			.select({ id: programmes.id, title: programmes.title, capacity: programmes.capacity })
			.from(programmes)
			.where(eq(programmes.status, "published")),
		db
			.select({ id: events.id, title: events.title, capacity: events.capacity })
			.from(events)
			.where(eq(events.status, "published")),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(contactSubmissions)
			.where(eq(contactSubmissions.status, "new")),
		db.select({ count: sql<number>`count(*)::int` }).from(mediaAssets),
		db
			.select({
				eventId: eventRegistrations.eventId,
				status: eventRegistrations.status,
				attendeeCount: eventRegistrations.attendeeCount,
				submittedAt: eventRegistrations.submittedAt,
			})
			.from(eventRegistrations),
		db
			.select({
				programmeId: programmeRegistrations.programmeId,
				status: programmeRegistrations.status,
				attendeeCount: programmeRegistrations.attendeeCount,
				submittedAt: programmeRegistrations.submittedAt,
			})
			.from(programmeRegistrations),
		db
			.select({
				enquiryType: contactSubmissions.enquiryType,
				submittedAt: contactSubmissions.submittedAt,
			})
			.from(contactSubmissions)
			.where(gte(contactSubmissions.submittedAt, sixMonthsAgo)),
		db
			.select({
				id: eventRegistrations.id,
				registrationCode: eventRegistrations.registrationCode,
				primaryName: eventRegistrations.primaryName,
				primaryEmail: eventRegistrations.primaryEmail,
				status: eventRegistrations.status,
				attendeeCount: eventRegistrations.attendeeCount,
				submittedAt: eventRegistrations.submittedAt,
			})
			.from(eventRegistrations)
			.orderBy(desc(eventRegistrations.submittedAt))
			.limit(4),
		db
			.select({
				id: programmeRegistrations.id,
				registrationCode: programmeRegistrations.registrationCode,
				primaryName: programmeRegistrations.primaryName,
				primaryEmail: programmeRegistrations.primaryEmail,
				status: programmeRegistrations.status,
				attendeeCount: programmeRegistrations.attendeeCount,
				submittedAt: programmeRegistrations.submittedAt,
			})
			.from(programmeRegistrations)
			.orderBy(desc(programmeRegistrations.submittedAt))
			.limit(4),
		db
			.select({
				id: auditLogs.id,
				actorEmail: auditLogs.actorEmail,
				action: auditLogs.action,
				entityType: auditLogs.entityType,
				createdAt: auditLogs.createdAt,
			})
			.from(auditLogs)
			.orderBy(desc(auditLogs.createdAt))
			.limit(100),
	]);

	const bucketMap = new Map(defaultHistogram.map((b) => [b.monthKey, b]));
	const regStatusCounts = {
		confirmed: 0,
		attended: 0,
		waitlisted: 0,
		cancelled: 0,
		totalAttendees: 0,
	};
	const progSeatMap = new Map<string, number>();
	const evtSeatMap = new Map<string, number>();

	for (const row of allEvtRegs) {
		regStatusCounts[row.status] += 1;
		if (row.status === "confirmed" || row.status === "attended") {
			regStatusCounts.totalAttendees += row.attendeeCount;
			evtSeatMap.set(row.eventId, (evtSeatMap.get(row.eventId) ?? 0) + row.attendeeCount);
		}
		const bucket = bucketMap.get(toMonthKey(row.submittedAt));
		if (bucket) {
			bucket.eventRegistrations += 1;
		}
	}

	let confirmedProgTotalSeats = 0;
	for (const row of allProgRegs) {
		regStatusCounts[row.status] += 1;
		if (row.status === "confirmed" || row.status === "attended") {
			regStatusCounts.totalAttendees += row.attendeeCount;
			progSeatMap.set(row.programmeId, (progSeatMap.get(row.programmeId) ?? 0) + row.attendeeCount);
		}
		if (row.status === "confirmed") {
			confirmedProgTotalSeats += row.attendeeCount;
		}
		const bucket = bucketMap.get(toMonthKey(row.submittedAt));
		if (bucket) {
			bucket.programmeRegistrations += 1;
		}
	}

	const enquiryByType = {
		parent_carer: 0,
		volunteer: 0,
		school_partner: 0,
		general: 0,
	};
	for (const row of allEnquiries) {
		enquiryByType[row.enquiryType] += 1;
		const bucket = bucketMap.get(toMonthKey(row.submittedAt));
		if (bucket) {
			bucket.enquiries += 1;
		}
	}

	const totalProgCap = progRows.reduce((acc, row) => acc + (row.capacity ?? 0), 0);
	const fillPct =
		totalProgCap > 0
			? Math.min(100, Math.round((confirmedProgTotalSeats / totalProgCap) * 100))
			: 0;

	const capacityItems: CapacityUtilizationItem[] = [
		...progRows.map((p) => {
			const confirmedSeats = progSeatMap.get(p.id) ?? 0;
			const pct = p.capacity ? Math.min(100, Math.round((confirmedSeats / p.capacity) * 100)) : 0;
			return {
				id: p.id,
				kind: "Programme" as const,
				title: p.title,
				confirmedSeats,
				capacity: p.capacity,
				fillPct: pct,
				href: `/admin/programmes/${p.id}`,
			};
		}),
		...eventRows.map((ev) => {
			const confirmedSeats = evtSeatMap.get(ev.id) ?? 0;
			const pct = ev.capacity ? Math.min(100, Math.round((confirmedSeats / ev.capacity) * 100)) : 0;
			return {
				id: ev.id,
				kind: "Event" as const,
				title: ev.title,
				confirmedSeats,
				capacity: ev.capacity,
				fillPct: pct,
				href: `/admin/events/${ev.id}`,
			};
		}),
	]
		.sort((a, b) => b.confirmedSeats - a.confirmedSeats)
		.slice(0, 5);

	const combinedRegs = [
		...recentEvtRegs.map((r) => ({
			...r,
			kind: "Event" as const,
			submittedAt: r.submittedAt.toISOString(),
		})),
		...recentProgRegs.map((r) => ({
			...r,
			kind: "Programme" as const,
			submittedAt: r.submittedAt.toISOString(),
		})),
	]
		.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
		.slice(0, 6);

	return {
		kpis: {
			publishedPages: Number(pagesCount[0]?.count ?? 0),
			publishedServices: Number(servicesCount[0]?.count ?? 0),
			publishedPosts: Number(postsCount[0]?.count ?? 0),
			activeProgrammes: progRows.length,
			upcomingEvents: eventRows.length,
			programmeCapacityFillPct: fillPct,
			newEnquiries: Number(newEnquiriesCount[0]?.count ?? 0),
			mediaCount: Number(mediaCount[0]?.count ?? 0),
		},
		analytics: {
			monthlyHistogram: defaultHistogram,
			registrationStatus: regStatusCounts,
			enquiryByType,
			capacityItems,
		},
		recentRegistrations: combinedRegs,
		recentAuditLogs: recentLogs.map((log) => ({
			...log,
			createdAt: log.createdAt.toISOString(),
		})),
	};
}
