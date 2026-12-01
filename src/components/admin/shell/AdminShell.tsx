"use client";

import { X } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { AdminSessionUser } from "@/lib/security/auth-guard";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopbar } from "./AdminTopbar";

/** Responsive RBAC-aware Admin workspace shell wrapping all `/admin/*` views cleanly. */
export function AdminShell({ user, children }: { user: AdminSessionUser; children: ReactNode }) {
	const [mobileOpen, setMobileOpen] = useState(false);

	return (
		<div className="flex min-h-screen bg-smoke text-ink">
			<aside className="hidden w-64 shrink-0 border-r border-ink/8 bg-white lg:block">
				<div className="sticky top-0 h-screen overflow-y-auto">
					<AdminSidebar role={user.role} />
				</div>
			</aside>

			{mobileOpen ? (
				<div className="fixed inset-0 z-50 flex lg:hidden">
					<div className="relative h-full w-72 max-w-[82vw] overflow-y-auto bg-white shadow-2xl">
						<button
							type="button"
							onClick={() => setMobileOpen(false)}
							aria-label="Close navigation"
							className="absolute top-4 right-4 rounded-full p-1.5 text-ink/60 hover:bg-smoke hover:text-ink"
						>
							<X className="size-4" aria-hidden="true" />
						</button>
						<AdminSidebar role={user.role} onNavigate={() => setMobileOpen(false)} />
					</div>
					<button
						type="button"
						aria-label="Dismiss navigation backdrop"
						onClick={() => setMobileOpen(false)}
						className="flex-1 bg-black/40 backdrop-blur-[2px]"
					/>
				</div>
			) : null}

			<div className="flex min-w-0 flex-1 flex-col">
				<AdminTopbar user={user} onOpenMobileNav={() => setMobileOpen(true)} />
				<main className="flex-1 p-4 sm:p-8">{children}</main>
			</div>
		</div>
	);
}
