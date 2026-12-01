"use client";

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { AdminConfirmDialog } from "./AdminConfirmDialog";

export interface AdminRowActionConfirm {
	title: string;
	description: string;
	confirmLabel?: string;
}

export interface AdminRowActionItem {
	id: string;
	label: string;
	icon?: React.ReactNode;
	href?: string;
	external?: boolean;
	onClick?: () => void;
	destructive?: boolean;
	confirm?: AdminRowActionConfirm;
}

interface MenuCoords {
	top: number;
	left: number;
	openUpward: boolean;
}

/**
 * Reusable ellipsis (`...`) table row actions menu rendered in a fixed body portal
 * with built-in confirmation dialog support for destructive actions.
 */
export function AdminRowActionsMenu({
	label,
	items,
}: {
	label: string;
	items: AdminRowActionItem[];
}) {
	const [open, setOpen] = useState(false);
	const [coords, setCoords] = useState<MenuCoords | null>(null);
	const [pendingConfirm, setPendingConfirm] = useState<AdminRowActionItem | null>(null);
	const buttonRef = useRef<HTMLButtonElement | null>(null);
	const menuRef = useRef<HTMLDivElement | null>(null);

	function updatePosition() {
		const rect = buttonRef.current?.getBoundingClientRect();
		if (!rect) {
			return;
		}
		const estimatedHeight = items.length * 38 + 16;
		const openUpward = window.innerHeight - rect.bottom < estimatedHeight + 16;
		const top = openUpward ? rect.top - 6 : rect.bottom + 6;
		const left = Math.max(12, Math.min(rect.right - 196, window.innerWidth - 208));
		setCoords({ top, left, openUpward });
	}

	function handleToggle() {
		if (open) {
			setOpen(false);
			return;
		}
		updatePosition();
		setOpen(true);
	}

	useEffect(() => {
		if (!open) {
			return;
		}

		function handlePointerDown(event: MouseEvent) {
			const target = event.target as Node;
			if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) {
				return;
			}
			setOpen(false);
		}

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setOpen(false);
				buttonRef.current?.focus();
			}
		}

		function handleViewportChange() {
			setOpen(false);
		}

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		window.addEventListener("scroll", handleViewportChange, true);
		window.addEventListener("resize", handleViewportChange);

		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("scroll", handleViewportChange, true);
			window.removeEventListener("resize", handleViewportChange);
		};
	}, [open]);

	if (items.length === 0) {
		return null;
	}

	return (
		<>
			<button
				ref={buttonRef}
				type="button"
				aria-label={label}
				aria-haspopup="menu"
				aria-expanded={open}
				onClick={handleToggle}
				className={cn(
					"inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-brand-teal hover:bg-smoke",
					open && "border-brand-teal bg-smoke",
				)}
			>
				<MoreHorizontal className="size-4" aria-hidden="true" />
			</button>

			{open && coords && typeof document !== "undefined"
				? createPortal(
						<div
							ref={menuRef}
							role="menu"
							aria-label={label}
							style={{
								position: "fixed",
								top: coords.top,
								left: coords.left,
								transform: coords.openUpward ? "translateY(-100%)" : undefined,
							}}
							className="z-50 w-48 rounded-[16px] border border-ink/10 bg-white p-1.5 shadow-xl"
						>
							{items.map((item) => {
								const baseClass = cn(
									"flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2 text-left text-xs font-medium transition-colors",
									item.destructive
										? "text-brand-coral hover:bg-brand-coral/10"
										: "text-ink hover:bg-smoke",
								);

								if (item.href) {
									return (
										<Link
											key={item.id}
											href={item.href}
											target={item.external ? "_blank" : undefined}
											rel={item.external ? "noopener noreferrer" : undefined}
											role="menuitem"
											onClick={() => setOpen(false)}
											className={baseClass}
										>
											{item.icon}
											<span>{item.label}</span>
										</Link>
									);
								}

								return (
									<button
										key={item.id}
										type="button"
										role="menuitem"
										onClick={() => {
											setOpen(false);
											if (item.confirm) {
												setPendingConfirm(item);
												return;
											}
											item.onClick?.();
										}}
										className={baseClass}
									>
										{item.icon}
										<span>{item.label}</span>
									</button>
								);
							})}
						</div>,
						document.body,
					)
				: null}

			<AdminConfirmDialog
				open={pendingConfirm !== null}
				title={pendingConfirm?.confirm?.title ?? "Confirm action"}
				description={pendingConfirm?.confirm?.description ?? "Are you sure you want to continue?"}
				confirmLabel={pendingConfirm?.confirm?.confirmLabel ?? pendingConfirm?.label ?? "Confirm"}
				destructive={Boolean(pendingConfirm?.destructive)}
				onCancel={() => setPendingConfirm(null)}
				onConfirm={() => {
					const target = pendingConfirm;
					setPendingConfirm(null);
					target?.onClick?.();
				}}
			/>
		</>
	);
}
