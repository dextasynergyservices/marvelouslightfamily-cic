"use client";

import { type ReactNode, useEffect, useRef } from "react";

export function VacancyAnchor({ children }: { children: ReactNode }) {
	const section = useRef<HTMLElement>(null);
	useEffect(() => {
		// The service route can stream this section after the initial fragment navigation.
		if (window.location.hash === "#work-with-us") {
			section.current?.scrollIntoView({ block: "start", behavior: "instant" });
		}
	}, []);
	return (
		<section
			ref={section}
			id="work-with-us"
			tabIndex={-1}
			aria-labelledby="work-with-us-heading"
			className="mx-3 scroll-mt-28 rounded-[24px] bg-[#192334] px-6 py-9 text-white sm:mx-4 sm:rounded-[32px] sm:px-10 sm:py-14 lg:px-14"
		>
			{children}
		</section>
	);
}
