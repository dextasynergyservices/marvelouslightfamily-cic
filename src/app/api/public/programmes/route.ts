import { NextResponse } from "next/server";
import { resolveProgrammesListing } from "@/lib/queries/resources";

export async function GET() {
	const programmes = await resolveProgrammesListing();

	return NextResponse.json(
		{ programmes },
		{
			headers: {
				"Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
			},
		},
	);
}
