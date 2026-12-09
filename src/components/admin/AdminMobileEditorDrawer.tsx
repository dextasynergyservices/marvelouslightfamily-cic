"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const DISMISS_DRAG_PX = 90;
const FLICK_VELOCITY_PX_PER_MS = 0.45;
const FLICK_MIN_DRAG_PX = 32;
const PULL_ACTIVATE_PX = 6;
const CLOSE_ANIMATION_MS = 280;

type DragSource = "header" | "body-pointer" | "body-touch" | null;

interface DragOriginState {
	active: boolean;
	pointerId: number | null;
	source: DragSource;
	startTime: number;
	startY: number;
}

const IDLE_DRAG: DragOriginState = {
	active: false,
	pointerId: null,
	source: null,
	startTime: 0,
	startY: 0,
};

export interface AdminMobileEditorDrawerProps {
	open: boolean;
	eyebrow?: string;
	title: string;
	badge?: string;
	headerAction?: React.ReactNode;
	onClose: () => void;
	children: React.ReactNode;
}

function isInteractiveTarget(target: EventTarget | null, includeFormText = false): boolean {
	if (!(target instanceof Element)) return false;
	const selector = includeFormText
		? "button, a, input, select, textarea, [contenteditable='true'], [role='button']"
		: "button, a, input, select, textarea, [role='button']";
	return Boolean(target.closest(selector));
}

export function AdminMobileEditorDrawer({
	open,
	eyebrow,
	title,
	badge,
	headerAction,
	onClose,
	children,
}: AdminMobileEditorDrawerProps) {
	const [mounted, setMounted] = useState(open);
	const [visible, setVisible] = useState(false);
	const [dragY, setDragY] = useState(0);
	const [dragging, setDragging] = useState(false);
	const dragOriginRef = useRef<DragOriginState>({ ...IDLE_DRAG });
	const scrollRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (open) {
			setMounted(true);
			setDragY(0);
			setDragging(false);
			dragOriginRef.current = { ...IDLE_DRAG };
			let frameTwo = 0;
			const frameOne = requestAnimationFrame(() => {
				frameTwo = requestAnimationFrame(() => {
					setVisible(true);
				});
			});
			return () => {
				cancelAnimationFrame(frameOne);
				if (frameTwo) cancelAnimationFrame(frameTwo);
			};
		}

		setVisible(false);
		setDragging(false);
		setDragY(0);
		dragOriginRef.current = { ...IDLE_DRAG };
		if (!mounted) return;
		const timer = setTimeout(() => {
			setMounted(false);
		}, CLOSE_ANIMATION_MS);
		return () => clearTimeout(timer);
	}, [open, mounted]);

	useEffect(() => {
		if (!open) return;
		const desktop = window.matchMedia("(min-width: 64rem)");
		if (desktop.matches) {
			onClose();
			return;
		}

		function handleBreakpointChange(event: MediaQueryListEvent) {
			if (event.matches) onClose();
		}

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				onClose();
			}
		}

		window.addEventListener("keydown", handleKeyDown);
		desktop.addEventListener("change", handleBreakpointChange);
		return () => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener("keydown", handleKeyDown);
			desktop.removeEventListener("change", handleBreakpointChange);
		};
	}, [open, onClose]);

	const finishDrag = useCallback(
		(deltaY: number, startTime: number) => {
			dragOriginRef.current = { ...IDLE_DRAG };
			setDragging(false);

			const elapsed = Math.max(1, performance.now() - startTime);
			const velocity = deltaY / elapsed;
			const shouldDismiss =
				deltaY >= DISMISS_DRAG_PX ||
				(deltaY > FLICK_MIN_DRAG_PX && velocity > FLICK_VELOCITY_PX_PER_MS);

			if (shouldDismiss) {
				onClose();
			} else {
				setDragY(0);
			}
		},
		[onClose],
	);

	const cancelDrag = useCallback(() => {
		dragOriginRef.current = { ...IDLE_DRAG };
		setDragging(false);
		setDragY(0);
	}, []);

	function handleHeaderPointerDown(e: React.PointerEvent<HTMLDivElement>) {
		if (e.pointerType === "mouse" && e.button !== 0) return;
		if (isInteractiveTarget(e.target, false)) return;

		dragOriginRef.current = {
			active: true,
			pointerId: e.pointerId,
			source: "header",
			startTime: performance.now(),
			startY: e.clientY,
		};
		e.currentTarget.setPointerCapture?.(e.pointerId);
		setDragging(true);
	}

	function handleHeaderPointerMove(e: React.PointerEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (!drag.active || drag.source !== "header" || drag.pointerId !== e.pointerId) return;
		setDragY(Math.max(0, e.clientY - drag.startY));
	}

	function handleHeaderPointerUp(e: React.PointerEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (!drag.active || drag.source !== "header" || drag.pointerId !== e.pointerId) return;
		try {
			e.currentTarget.releasePointerCapture?.(e.pointerId);
		} catch {
			// Ignore if pointer capture was already released.
		}
		finishDrag(Math.max(0, e.clientY - drag.startY), drag.startTime);
	}

	function handleHeaderPointerCancel(e: React.PointerEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (!drag.active || drag.source !== "header" || drag.pointerId !== e.pointerId) return;
		cancelDrag();
	}

	function handleBodyPointerDown(e: React.PointerEvent<HTMLDivElement>) {
		if (e.pointerType === "touch") return;
		if (e.pointerType === "mouse" && e.button !== 0) return;
		if (!scrollRef.current || scrollRef.current.scrollTop > 0) return;
		if (isInteractiveTarget(e.target, true)) return;

		dragOriginRef.current = {
			active: false,
			pointerId: e.pointerId,
			source: "body-pointer",
			startTime: performance.now(),
			startY: e.clientY,
		};
	}

	function handleBodyPointerMove(e: React.PointerEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (drag.source !== "body-pointer" || drag.pointerId !== e.pointerId) return;
		if (!scrollRef.current) return;

		const delta = e.clientY - drag.startY;
		if (!drag.active) {
			if (scrollRef.current.scrollTop > 0 || delta < -4) {
				dragOriginRef.current = { ...IDLE_DRAG };
				return;
			}
			if (delta > PULL_ACTIVATE_PX) {
				dragOriginRef.current = {
					...drag,
					active: true,
					startTime: performance.now(),
					startY: e.clientY,
				};
				e.currentTarget.setPointerCapture?.(e.pointerId);
				setDragging(true);
				setDragY(0);
			}
			return;
		}

		setDragY(Math.max(0, delta));
	}

	function handleBodyPointerUp(e: React.PointerEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (drag.source !== "body-pointer" || drag.pointerId !== e.pointerId) return;
		if (!drag.active) {
			dragOriginRef.current = { ...IDLE_DRAG };
			return;
		}
		try {
			e.currentTarget.releasePointerCapture?.(e.pointerId);
		} catch {
			// Ignore if pointer capture was already released.
		}
		finishDrag(Math.max(0, e.clientY - drag.startY), drag.startTime);
	}

	function handleBodyPointerCancel(e: React.PointerEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (drag.source !== "body-pointer" || drag.pointerId !== e.pointerId) return;
		if (drag.active) {
			cancelDrag();
		} else {
			dragOriginRef.current = { ...IDLE_DRAG };
		}
	}

	function handleBodyTouchStart(e: React.TouchEvent<HTMLDivElement>) {
		if (e.touches.length !== 1) return;
		if (!scrollRef.current || scrollRef.current.scrollTop > 0) return;
		if (isInteractiveTarget(e.target, true)) return;

		dragOriginRef.current = {
			active: false,
			pointerId: null,
			source: "body-touch",
			startTime: performance.now(),
			startY: e.touches[0].clientY,
		};
	}

	function handleBodyTouchMove(e: React.TouchEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (drag.source !== "body-touch" || e.touches.length !== 1) return;
		if (!scrollRef.current) return;

		const clientY = e.touches[0].clientY;
		const delta = clientY - drag.startY;
		if (!drag.active) {
			if (scrollRef.current.scrollTop > 0 || delta < -4) {
				dragOriginRef.current = { ...IDLE_DRAG };
				return;
			}
			if (delta > PULL_ACTIVATE_PX) {
				dragOriginRef.current = {
					...drag,
					active: true,
					startTime: performance.now(),
					startY: clientY,
				};
				setDragging(true);
				setDragY(0);
			}
			return;
		}

		setDragY(Math.max(0, delta));
	}

	function handleBodyTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
		const drag = dragOriginRef.current;
		if (drag.source !== "body-touch") return;
		if (!drag.active) {
			dragOriginRef.current = { ...IDLE_DRAG };
			return;
		}
		const endY = e.changedTouches[0]?.clientY ?? drag.startY;
		finishDrag(Math.max(0, endY - drag.startY), drag.startTime);
	}

	function handleBodyTouchCancel() {
		const drag = dragOriginRef.current;
		if (drag.source !== "body-touch") return;
		if (drag.active) {
			cancelDrag();
		} else {
			dragOriginRef.current = { ...IDLE_DRAG };
		}
	}

	if (!mounted) return null;

	const backdropOpacity = dragging ? Math.max(0.15, 1 - dragY / 320) : visible ? 1 : 0;

	return (
		<div className="lg:hidden">
			{/* Backdrop */}
			<button
				type="button"
				aria-label="Close mobile editor drawer"
				onClick={onClose}
				style={{
					opacity: backdropOpacity,
					transition: dragging ? "none" : "opacity 280ms ease-out",
				}}
				className={cn(
					"fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]",
					!visible && !dragging && "pointer-events-none",
				)}
			/>

			{/* Native-style bottom sheet */}
			<div
				role="dialog"
				aria-modal="true"
				aria-label={title}
				style={{
					transform: visible ? `translate3d(0, ${dragY}px, 0)` : "translate3d(0, 100%, 0)",
					transition: dragging ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
				}}
				className="fixed inset-x-0 top-10 bottom-0 z-40 flex flex-col overflow-hidden rounded-t-[28px] border-t border-black/15 bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.18)]"
			>
				{/* Grab handle + sticky drawer header (supports touch + mouse pointer drag down) */}
				<div
					onPointerDown={handleHeaderPointerDown}
					onPointerMove={handleHeaderPointerMove}
					onPointerUp={handleHeaderPointerUp}
					onPointerCancel={handleHeaderPointerCancel}
					className="shrink-0 touch-none select-none cursor-grab active:cursor-grabbing border-b border-black/10 bg-[#fafaf9] px-5 pt-3 pb-3.5"
				>
					<div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-black/20" aria-hidden="true" />
					<div className="flex items-start justify-between gap-3">
						<div className="min-w-0 flex-1">
							{eyebrow && (
								<p className="text-[11px] font-semibold tracking-wider text-black/45 uppercase">
									{eyebrow}
								</p>
							)}
							<div className="mt-0.5 flex flex-wrap items-center gap-2">
								<h2 className="truncate font-heading text-base font-bold text-black">{title}</h2>
								{badge && (
									<span className="shrink-0 rounded-full bg-[#13A5B8]/10 px-2 py-0.5 text-[11px] font-semibold text-[#13A5B8]">
										{badge}
									</span>
								)}
							</div>
						</div>

						<div className="flex shrink-0 items-center gap-2">
							{headerAction}
							<button
								type="button"
								onClick={onClose}
								aria-label="Close editor"
								className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white text-black/65 transition hover:bg-black/5 hover:text-black"
							>
								<X className="h-4 w-4" />
							</button>
						</div>
					</div>
				</div>

				{/* Scrollable form body with native pull-down-from-top dismissal */}
				<div
					ref={scrollRef}
					onPointerDown={handleBodyPointerDown}
					onPointerMove={handleBodyPointerMove}
					onPointerUp={handleBodyPointerUp}
					onPointerCancel={handleBodyPointerCancel}
					onTouchStart={handleBodyTouchStart}
					onTouchMove={handleBodyTouchMove}
					onTouchEnd={handleBodyTouchEnd}
					onTouchCancel={handleBodyTouchCancel}
					className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 pb-10"
				>
					{children}
				</div>
			</div>
		</div>
	);
}
