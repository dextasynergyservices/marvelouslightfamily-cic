import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TeamSecurityClient } from "@/components/admin/team/TeamSecurityClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { staffInvitations, user } from "@/db/schema/auth";
import { auditLogs } from "@/db/schema/security";
import { getAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

export const metadata: Metadata = {
	title: "Team & Security | Admin",
};

async function AdminTeamContent({
	defaultTab = "team",
}: {
	defaultTab?: "team" | "invites" | "audit";
}) {
	const session = await getAdminSession();
	if (session?.user.role !== "admin") {
		redirect("/admin");
	}

	const [usersRows, invitesRows, logsRows] = hasLiveDatabaseUrl()
		? await Promise.all([
				db.select().from(user).orderBy(desc(user.createdAt)),
				db.select().from(staffInvitations).orderBy(desc(staffInvitations.createdAt)),
				db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(200),
			])
		: [[], [], []];

	return (
		<TeamSecurityClient
			currentUserId={session.user.id}
			defaultTab={defaultTab}
			initialUsers={usersRows.map((u) => ({
				id: u.id,
				name: u.name,
				email: u.email,
				role: u.role,
				isActive: u.isActive,
				createdAt: u.createdAt.toISOString(),
			}))}
			initialInvites={invitesRows.map((i) => ({
				id: i.id,
				email: i.email,
				role: i.role,
				expiresAt: i.expiresAt.toISOString(),
				acceptedAt: i.acceptedAt ? i.acceptedAt.toISOString() : null,
				createdAt: i.createdAt.toISOString(),
			}))}
			initialLogs={logsRows.map((l) => ({
				id: l.id,
				actorEmail: l.actorEmail,
				action: l.action,
				entityType: l.entityType,
				entityId: l.entityId,
				ipAddress: l.ipAddress,
				createdAt: l.createdAt.toISOString(),
			}))}
		/>
	);
}

export default function AdminTeamPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminTeamContent defaultTab="team" />
		</Suspense>
	);
}
