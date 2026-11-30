"use client";

import { useEffect, useState } from "react";

/** Renders the current calendar year after mount so static prerendering stays deterministic. */
export function CopyrightYear() {
	const [year, setYear] = useState(2026);

	useEffect(() => {
		setYear(new Date().getFullYear());
	}, []);

	return <span>{year}</span>;
}
