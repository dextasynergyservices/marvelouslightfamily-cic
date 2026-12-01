import Link from "next/link";
import { Suspense } from "react";
import { AcceptInviteForm } from "@/components/admin/auth/AcceptInviteForm";
import { AdminAuthShell } from "@/components/admin/auth/AdminAuthShell";
import { findPendingInvitationByToken } from "@/lib/admin/auth-helpers";

async function InviteContent({ params }: { params: Promise<{ token: string }> }) {
	const { token } = await params;
	const invite = await findPendingInvitationByToken(token);

	if (!invite) {
		return (
			<AdminAuthShell
				eyebrow="Staff Invitation"
				title="Invitation Unavailable"
				subtitle="This staff invitation link is invalid, has already been accepted, or has expired."
			>
				<div className="text-center">
					<Link
						href="/admin/login"
						className="inline-flex h-11 items-center justify-center rounded-full bg-brand-teal px-6 text-sm font-semibold text-white hover:bg-brand-teal-dark"
					>
						Go to Staff Sign In
					</Link>
				</div>
			</AdminAuthShell>
		);
	}

	return (
		<AdminAuthShell
			eyebrow="Staff Invitation"
			title="Activate Your Portal Access"
			subtitle="Choose your name and password below to join the Marvellous Light Family CIC team."
		>
			<AcceptInviteForm
				token={token}
				invitedEmail={invite.email}
				role={invite.role}
				recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
			/>
		</AdminAuthShell>
	);
}

export default function AdminAcceptInvitePage({ params }: { params: Promise<{ token: string }> }) {
	return (
		<Suspense fallback={<div className="min-h-screen bg-smoke" />}>
			<InviteContent params={params} />
		</Suspense>
	);
}
