import type { Metadata } from "next";
import { Suspense } from "react";
import { PagesDirectoryClient } from "@/components/admin/pages/PagesDirectoryClient";
import { getAdminPagesList } from "@/lib/admin/pages";
import { requireAdminSession } from "@/lib/security/auth-guard";
import AdminProtectedLoading from "../loading";

export const metadata: Metadata = {
	title: "Pages Studio | Admin",
};

async function PagesDirectoryContent() {
	const [session, pages] = await Promise.all([requireAdminSession(), getAdminPagesList()]);
	return <PagesDirectoryClient initialPages={pages} role={session.user.role} />;
}

export default function AdminPagesDirectoryPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<PagesDirectoryContent />
		</Suspense>
	);
}
