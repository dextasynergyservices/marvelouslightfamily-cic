import { NextResponse } from "next/server";
import { resolveEventsListing } from "@/lib/queries/resources";

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const eventType = searchParams.get("type")?.trim() || undefined;
	const events = await resolveEventsListing(eventType);

	return NextResponse.json(
		{ events },
		{
			headers: {
				"Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
			},
		},
	);
}
