"use client";

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

const STORAGE_KEY = "mlfcic-calm-mode";

export interface CalmModeContextValue {
	calmMode: boolean;
	reducedMotion: boolean;
	effectiveCalmMode: boolean;
	setCalmMode: (value: boolean) => void;
	toggleCalmMode: () => void;
}

const CalmModeContext = createContext<CalmModeContextValue | null>(null);

/**
 * Provides persistent SEND-friendly Calm Mode state and automatically synchronizes
 * with `prefers-reduced-motion` while exposing `data-calm-mode` on `<html>`.
 */
export function CalmModeProvider({ children }: { children: ReactNode }) {
	const [calmMode, setCalmModeState] = useState(false);
	const [reducedMotion, setReducedMotion] = useState(false);

	useEffect(() => {
		try {
			const saved = window.localStorage.getItem(STORAGE_KEY);
			if (saved === "true") {
				setCalmModeState(true);
			}
		} catch {
			// Ignore storage errors in restricted browsing contexts.
		}

		if (typeof window.matchMedia !== "function") {
			return;
		}

		const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
		setReducedMotion(mediaQuery.matches);

		const onChange = (event: MediaQueryListEvent) => {
			setReducedMotion(event.matches);
		};

		mediaQuery.addEventListener("change", onChange);
		return () => mediaQuery.removeEventListener("change", onChange);
	}, []);

	const effectiveCalmMode = calmMode || reducedMotion;

	useEffect(() => {
		document.documentElement.dataset.calmMode = effectiveCalmMode ? "true" : "false";
	}, [effectiveCalmMode]);

	const setCalmMode = useCallback((value: boolean) => {
		setCalmModeState(value);
		try {
			window.localStorage.setItem(STORAGE_KEY, value ? "true" : "false");
		} catch {
			// Ignore storage write errors.
		}
	}, []);

	const toggleCalmMode = useCallback(() => {
		setCalmModeState((prev) => {
			const next = !prev;
			try {
				window.localStorage.setItem(STORAGE_KEY, next ? "true" : "false");
			} catch {
				// Ignore storage write errors.
			}
			return next;
		});
	}, []);

	const value = useMemo<CalmModeContextValue>(
		() => ({
			calmMode,
			reducedMotion,
			effectiveCalmMode,
			setCalmMode,
			toggleCalmMode,
		}),
		[calmMode, reducedMotion, effectiveCalmMode, setCalmMode, toggleCalmMode],
	);

	return <CalmModeContext.Provider value={value}>{children}</CalmModeContext.Provider>;
}

/** Reads Calm Mode state; throws if used outside `CalmModeProvider`. */
export function useCalmMode(): CalmModeContextValue {
	const ctx = useContext(CalmModeContext);
	if (!ctx) {
		throw new Error("useCalmMode must be used within CalmModeProvider");
	}
	return ctx;
}

/** Optional Calm Mode reader that falls back to inactive defaults outside `CalmModeProvider`. */
export function useOptionalCalmMode(): CalmModeContextValue | null {
	return useContext(CalmModeContext);
}
