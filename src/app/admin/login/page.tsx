import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminAuthShell } from "@/components/admin/auth/AdminAuthShell";
import { AdminLoginForm } from "@/components/admin/auth/AdminLoginForm";
import { getAdminUserCount } from "@/lib/admin/auth-helpers";
import { getAdminSession } from "@/lib/security/auth-guard";

async function LoginContent() {
	const count = await getAdminUserCount();
	if (count === 0) {
		redirect("/admin/setup");
	}

	const session = await getAdminSession();
	if (session) {
		redirect("/admin");
	}

	return (
		<AdminAuthShell
			eyebrow="Staff Portal"
			title="Sign In to Admin"
			subtitle="Manage pages, services, Brilliant Minds Family Hub registrations, events and community guides."
		>
			<AdminLoginForm recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY} />
		</AdminAuthShell>
	);
}

/** Staff Admin sign-in route redirecting cleanly to `/admin/setup` on an empty DB or `/admin` if signed in. */
export default function AdminLoginPage() {
	return (
		<Suspense fallback={<div className="min-h-screen bg-smoke" />}>
			<LoginContent />
		</Suspense>
	);
}
