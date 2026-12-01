import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { AuthGuardError, requireRole } from "@/lib/security/auth-guard";

export async function GET(request: Request): Promise<NextResponse> {
	try {
		await requireRole("admin", request.headers);
		const users = await db
			.select({
				id: user.id,
				name: user.name,
				email: user.email,
				role: user.role,
				isActive: user.isActive,
				createdAt: user.createdAt,
			})
			.from(user)
			.orderBy(desc(user.createdAt));

		return NextResponse.json({ users }, { status: 200 });
	} catch (error) {
		if (error instanceof AuthGuardError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		return NextResponse.json({ error: "Unable to load staff accounts." }, { status: 500 });
	}
}
