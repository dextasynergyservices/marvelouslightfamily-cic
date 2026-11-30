import type { NextResponse } from "next/server";
import { handleContactPost } from "@/lib/contact/submit";

export async function POST(request: Request): Promise<NextResponse> {
	return handleContactPost(request);
}
