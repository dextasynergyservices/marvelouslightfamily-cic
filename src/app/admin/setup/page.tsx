import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminAuthShell } from "@/components/admin/auth/AdminAuthShell";
import { AdminSetupForm } from "@/components/admin/auth/AdminSetupForm";
import { getAdminUserCount } from "@/lib/admin/auth-helpers";

async function SetupContent() {
	const count = await getAdminUserCount();
	if (count > 0) {
		redirect("/admin/login");
	}

	return (
		<AdminAuthShell
			eyebrow="First-Time Setup"
			title="Create Primary Administrator"
			subtitle="Set up your first administrator account for Marvellous Light Family CIC. This page locks permanently once completed."
		>
			<AdminSetupForm recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY} />
		</AdminAuthShell>
	);
}

/** One-time initial Admin setup page; permanently redirects to `/admin/login` once first user exists. */
export default function AdminSetupPage() {
	return (
		<Suspense fallback={<div className="min-h-screen bg-smoke" />}>
			<SetupContent />
		</Suspense>
	);
}
