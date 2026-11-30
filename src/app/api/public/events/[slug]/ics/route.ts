import { NextResponse } from "next/server";
import { generateIcsCalendarEvent } from "@/lib/email/ics";
import { buildEmailUrl } from "@/lib/email/url";
import { resolveEventDetailBySlug } from "@/lib/queries/resources";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
	const { slug } = await context.params;
	const found = await resolveEventDetailBySlug(slug);
	if (!found) {
		return NextResponse.json({ error: "Event not found" }, { status: 404 });
	}

	const { event } = found;
	const ics = generateIcsCalendarEvent({
		uid: `event-${event.slug}`,
		title: event.title,
		description: event.summary,
		location: `${event.venueName}, ${event.venueAddress}`,
		startAt: event.startAt,
		endAt: event.endAt,
		url: buildEmailUrl(`/events/${event.slug}`),
	});

	return new Response(ics, {
		status: 200,
		headers: {
			"Content-Type": "text/calendar; charset=utf-8",
			"Content-Disposition": `attachment; filename="${event.slug}.ics"`,
			"Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
		},
	});
}
