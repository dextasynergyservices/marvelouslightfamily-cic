"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { AnnouncementBarConfig } from "@/db/schema/cms";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;

/** Optional Admin-toggled top announcement strip with dismiss support. */
export function AnnouncementBar({ config }: { config: AnnouncementBarConfig }) {
	const [dismissed, setDismissed] = useState(false);

	if (!config.enabled || dismissed || !config.text.trim()) {
		return null;
	}

	const backgroundColor =
		config.bgColor && HEX_COLOR_RE.test(config.bgColor) ? config.bgColor : "#002870";

	return (
		<section
			aria-label="Announcement"
			style={{ backgroundColor }}
			className="relative z-40 px-4 py-2 text-center text-xs font-medium text-white"
		>
			<div className="mx-auto flex max-w-[1408px] flex-wrap items-center justify-center gap-x-3 gap-y-1 pr-7">
				<span>{config.text}</span>
				{config.ctaLabel && config.ctaHref ? (
					<Link
						href={config.ctaHref}
						className="inline-flex items-center gap-1 rounded-full bg-brand-gold px-2.5 py-0.5 text-[11px] font-semibold text-brand-navy transition-opacity hover:opacity-90"
					>
						<span>{config.ctaLabel}</span>
						<ArrowRight className="size-3" aria-hidden="true" />
					</Link>
				) : null}
			</div>

			<button
				type="button"
				onClick={() => setDismissed(true)}
				aria-label="Dismiss announcement"
				className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
			>
				<X className="size-3.5" aria-hidden="true" />
			</button>
		</section>
	);
}
