import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { auditLogs } from "@/db/schema/security";
import { AuthGuardError, requireRole } from "@/lib/security/auth-guard";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireRole("admin", request.headers);
		const logs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(200);
		return NextResponse.json({ logs }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load audit logs." }, { status: 500 });
	}
}
