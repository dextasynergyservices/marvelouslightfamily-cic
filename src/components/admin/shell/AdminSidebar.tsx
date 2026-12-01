"use client";

import {
	BookOpen,
	Calendar,
	Compass,
	FileText,
	HeartHandshake,
	Image as ImageIcon,
	LayoutDashboard,
	Mail,
	Navigation,
	Palette,
	Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AdminRole } from "@/lib/security/auth-guard";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
	{ label: "Dashboard", href: "/admin", icon: LayoutDashboard, adminOnly: false },
	{ label: "Pages Studio", href: "/admin/pages", icon: FileText, adminOnly: false },
	{ label: "Services", href: "/admin/services", icon: HeartHandshake, adminOnly: false },
	{ label: "Programmes", href: "/admin/programmes", icon: Compass, adminOnly: false },
	{ label: "Events", href: "/admin/events", icon: Calendar, adminOnly: false },
	{ label: "Blog Stories", href: "/admin/blog", icon: BookOpen, adminOnly: false },
	{ label: "Submissions", href: "/admin/submissions", icon: Mail, adminOnly: false },
	{ label: "Media Library", href: "/admin/media", icon: ImageIcon, adminOnly: false },
	{ label: "Navigation", href: "/admin/navigation", icon: Navigation, adminOnly: true },
	{ label: "Theme & Settings", href: "/admin/settings", icon: Palette, adminOnly: true },
	{ label: "Team & Security", href: "/admin/team", icon: Users, adminOnly: true },
] as const;

export function AdminSidebar({ role, onNavigate }: { role: AdminRole; onNavigate?: () => void }) {
	const pathname = usePathname();
	const items = NAV_ITEMS.filter((item) => !item.adminOnly || role === "admin");

	return (
		<div className="flex h-full flex-col justify-between bg-white px-4 py-5">
			<div className="space-y-6">
				<Link href="/admin" onClick={onNavigate} className="block px-2">
					<Image
						src="/images/logo-color.png"
						alt="Marvellous Light Family CIC"
						width={170}
						height={52}
						preload
						loading="eager"
						className="h-11 w-auto object-contain"
					/>
				</Link>

				<nav aria-label="Admin navigation" className="space-y-1">
					{items.map((item) => {
						const Icon = item.icon;
						const active =
							item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

						return (
							<Link
								key={item.href}
								href={item.href}
								onClick={onNavigate}
								className={cn(
									"flex items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-sm font-medium transition-colors",
									active
										? "bg-brand-teal text-white shadow-2xs"
										: "text-ink/75 hover:bg-smoke hover:text-ink",
								)}
							>
								<Icon className="size-4 shrink-0" aria-hidden="true" />
								<span>{item.label}</span>
							</Link>
						);
					})}
				</nav>
			</div>

			<div className="rounded-[16px] bg-smoke p-4 text-xs text-ink-muted">
				<p className="font-semibold text-brand-navy">Staff Portal</p>
				<p className="mt-1">Every publish immediately refreshes live public pages.</p>
			</div>
		</div>
	);
}
