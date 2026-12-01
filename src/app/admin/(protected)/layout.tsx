import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { AdminShell } from "@/components/admin/shell/AdminShell";
import { getAdminSession } from "@/lib/security/auth-guard";

async function ProtectedAdminGate({ children }: { children: ReactNode }) {
	const session = await getAdminSession();
	if (!session) {
		redirect("/admin/login");
	}

	return <AdminShell user={session.user}>{children}</AdminShell>;
}

/** Server-verified RBAC layout guarding all `/admin/*` management routes cleanly inside `<Suspense>`. */
export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
	return (
		<Suspense fallback={<div className="min-h-screen bg-smoke" />}>
			<ProtectedAdminGate>{children}</ProtectedAdminGate>
		</Suspense>
	);
}
