import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ServicesManagerClient } from "@/components/admin/services/ServicesManagerClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { services } from "@/db/schema/content";
import { requireAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

export const metadata: Metadata = {
	title: "Services CMS | Admin",
};

async function AdminServicesContent() {
	const [session, rows] = await Promise.all([
		requireAdminSession(),
		hasLiveDatabaseUrl()
			? db.select().from(services).orderBy(asc(services.sortOrder), asc(services.title))
			: Promise.resolve([]),
	]);

	return <ServicesManagerClient initialServices={rows} role={session.user.role} />;
}

export default function AdminServicesPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminServicesContent />
		</Suspense>
	);
}
