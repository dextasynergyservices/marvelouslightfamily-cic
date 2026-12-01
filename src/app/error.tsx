"use client";

import { Home, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	useEffect(() => {
		console.error("[GlobalError]", error.message);
	}, [error]);

	return (
		<main className="flex min-h-screen items-center justify-center bg-smoke px-4 py-16">
			<div className="w-full max-w-lg rounded-[28px] bg-white p-8 text-center shadow-2xs sm:p-12">
				<Image
					src="/images/logo-color.png"
					alt="Marvellous Light Family CIC"
					width={180}
					height={54}
					className="mx-auto h-12 w-auto object-contain"
				/>

				<p className="mt-8 inline-flex rounded-full bg-brand-coral/12 px-3.5 py-1 text-xs font-semibold tracking-widest text-brand-coral uppercase">
					Something Went Wrong
				</p>

				<h1 className="mt-4 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
					We paused to keep things safe
				</h1>

				<p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
					An unexpected hiccup interrupted loading this page. Try refreshing once, or head back to
					our calm Home page.
				</p>

				<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
					<button
						type="button"
						onClick={reset}
						className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
					>
						<RotateCcw className="size-4" aria-hidden="true" />
						<span>Try Again</span>
					</button>
					<Link
						href="/"
						className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-medium text-ink hover:border-brand-teal"
					>
						<Home className="size-4" aria-hidden="true" />
						<span>Go Home</span>
					</Link>
				</div>
			</div>
		</main>
	);
}
