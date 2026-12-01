import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactSubmissions } from "@/db/schema/events";
import { AuthGuardError, requireAdminSession } from "@/lib/security/auth-guard";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireAdminSession(request.headers);
		const rows = await db
			.select()
			.from(contactSubmissions)
			.orderBy(desc(contactSubmissions.submittedAt));
		return NextResponse.json({ submissions: rows }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load submissions." }, { status: 500 });
	}
}
