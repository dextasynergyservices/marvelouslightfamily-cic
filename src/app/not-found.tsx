import { ArrowRight, Compass, Home, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function GlobalNotFound() {
	return (
		<main className="flex min-h-screen items-center justify-center bg-smoke px-4 py-16">
			<div className="w-full max-w-xl rounded-[28px] bg-white p-8 text-center shadow-2xs sm:p-12">
				<Link href="/" className="mx-auto inline-block">
					<Image
						src="/images/logo-color.png"
						alt="Marvellous Light Family CIC"
						width={180}
						height={54}
						className="mx-auto h-12 w-auto object-contain"
					/>
				</Link>

				<p className="mt-8 inline-flex rounded-full bg-brand-ice-soft px-3.5 py-1 text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Page Not Found (404)
				</p>

				<h1 className="mt-4 text-3xl font-normal tracking-tight text-ink sm:text-4xl">
					This page seems to have wandered off
				</h1>

				<p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
					The link may have moved or been unpublished. Everything else at Marvellous Light Family
					CIC is right where you expect it.
				</p>

				<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
					<Link
						href="/"
						className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-teal"
					>
						<Home className="size-4" aria-hidden="true" />
						<span>Back to Home</span>
					</Link>
					<Link
						href="/programmes"
						className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-brand-teal hover:text-brand-teal"
					>
						<Compass className="size-4" aria-hidden="true" />
						<span>Explore Programmes</span>
					</Link>
					<Link
						href="/contact"
						className="inline-flex items-center gap-1.5 rounded-full bg-smoke px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-brand-plum hover:text-white"
					>
						<Mail className="size-4" aria-hidden="true" />
						<span>Contact Us</span>
						<ArrowRight className="size-3.5" aria-hidden="true" />
					</Link>
				</div>
			</div>
		</main>
	);
}
