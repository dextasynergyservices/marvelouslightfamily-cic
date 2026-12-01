import { NextResponse } from "next/server";
import { resolveBlogListing } from "@/lib/queries/resources";

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const category = searchParams.get("category")?.trim() || undefined;
	const data = await resolveBlogListing(category);

	return NextResponse.json(data, {
		headers: {
			"Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
		},
	});
}
