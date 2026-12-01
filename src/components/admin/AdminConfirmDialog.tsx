"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export interface AdminConfirmDialogProps {
	open: boolean;
	title: string;
	description: string;
	confirmLabel?: string;
	cancelLabel?: string;
	destructive?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}

/**
 * Accessible confirmation dialog rendered in a top-level portal (`z-[60]`)
 * for destructive or sensitive Admin mutations on both mobile and desktop.
 */
export function AdminConfirmDialog({
	open,
	title,
	description,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	destructive = true,
	onConfirm,
	onCancel,
}: AdminConfirmDialogProps) {
	useEffect(() => {
		if (!open) {
			return;
		}
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				onCancel();
			}
		}
		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [open, onCancel]);

	if (!open || typeof document === "undefined") {
		return null;
	}

	return createPortal(
		<div
			className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
			role="alertdialog"
			aria-modal="true"
			aria-labelledby="admin-confirm-title"
			aria-describedby="admin-confirm-desc"
		>
			<div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
				<div className="flex items-start justify-between gap-3">
					<div className="flex items-start gap-3">
						<span
							className={cn(
								"mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl",
								destructive
									? "bg-brand-coral/15 text-brand-coral"
									: "bg-brand-teal/15 text-brand-teal",
							)}
						>
							<AlertTriangle className="size-5" aria-hidden="true" />
						</span>
						<div>
							<h2 id="admin-confirm-title" className="text-lg font-medium text-ink">
								{title}
							</h2>
							<p id="admin-confirm-desc" className="mt-1.5 text-sm leading-relaxed text-ink-muted">
								{description}
							</p>
						</div>
					</div>
					<button
						type="button"
						onClick={onCancel}
						aria-label="Close confirmation dialog"
						className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-smoke text-ink-muted hover:text-ink"
					>
						<X className="size-4" aria-hidden="true" />
					</button>
				</div>

				<div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
					<button
						type="button"
						onClick={onCancel}
						className="rounded-full border border-ink/15 px-5 py-2 text-xs font-medium text-ink hover:bg-smoke"
					>
						{cancelLabel}
					</button>
					<button
						type="button"
						onClick={onConfirm}
						className={cn(
							"rounded-full px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90",
							destructive ? "bg-brand-coral" : "bg-brand-teal",
						)}
					>
						{confirmLabel}
					</button>
				</div>
			</div>
		</div>,
		document.body,
	);
}
