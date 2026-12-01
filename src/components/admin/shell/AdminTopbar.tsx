"use client";

import { ExternalLink, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { AdminSessionUser } from "@/lib/security/auth-guard";

export function AdminTopbar({
	user,
	onOpenMobileNav,
}: {
	user: AdminSessionUser;
	onOpenMobileNav: () => void;
}) {
	const [signingOut, setSigningOut] = useState(false);

	async function handleSignOut() {
		setSigningOut(true);
		try {
			const response = await fetch("/api/auth/sign-out", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "same-origin",
				body: JSON.stringify({}),
			});

			if (!response.ok) {
				let errorMessage = "Unable to sign out right now.";
				try {
					const payload = (await response.json()) as { message?: string };
					if (payload?.message) {
						errorMessage = payload.message;
					}
				} catch {
					// Ignore non-JSON error bodies.
				}
				toast.error(errorMessage);
				setSigningOut(false);
				return;
			}

			toast.success("Signed out cleanly.");
			window.location.assign("/admin/login");
		} catch {
			toast.error("Unable to sign out right now.");
			setSigningOut(false);
		}
	}

	return (
		<header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-ink/8 bg-white/95 px-4 backdrop-blur-sm sm:px-8">
			<div className="flex items-center gap-3">
				<button
					type="button"
					onClick={onOpenMobileNav}
					aria-label="Open admin navigation"
					className="inline-flex size-9 items-center justify-center rounded-full border border-ink/15 text-ink hover:bg-smoke lg:hidden"
				>
					<Menu className="size-4" aria-hidden="true" />
				</button>

				<div className="hidden items-center gap-2 sm:flex">
					<span className="text-sm font-medium text-ink">{user.name}</span>
					<span className="rounded-full bg-brand-navy/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-navy uppercase">
						{user.role}
					</span>
				</div>
			</div>

			<div className="flex items-center gap-3">
				<Link
					href="/"
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-smoke"
				>
					<span>View Site</span>
					<ExternalLink className="size-3" aria-hidden="true" />
				</Link>

				<button
					type="button"
					onClick={handleSignOut}
					disabled={signingOut}
					className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
				>
					<LogOut className="size-3.5" aria-hidden="true" />
					<span>{signingOut ? "Signing out..." : "Sign Out"}</span>
				</button>
			</div>
		</header>
	);
}
