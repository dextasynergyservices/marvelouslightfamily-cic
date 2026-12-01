import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export interface AdminAuthShellProps {
	eyebrow: string;
	title: string;
	subtitle: string;
	children: ReactNode;
}

/** Roveia-matched centered authentication card wrapper for Setup, Login, and Staff Invitations. */
export function AdminAuthShell({ eyebrow, title, subtitle, children }: AdminAuthShellProps) {
	return (
		<main className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(155deg,#F7FBFB_0%,#EEF8FA_45%,#E2F5F8_100%)] px-4 py-12">
			<div className="w-full max-w-[460px] space-y-6 rounded-[24px] border border-ink/10 bg-white p-7 shadow-sm sm:p-10">
				<div className="space-y-3 text-center">
					<Link href="/" className="inline-flex justify-center">
						<Image
							src="/images/logo-color.png"
							alt="Marvellous Light Family CIC"
							width={180}
							height={54}
							preload
							loading="eager"
							className="h-12 w-auto object-contain"
						/>
					</Link>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						{eyebrow}
					</p>
					<h1 className="text-2xl font-normal tracking-[-0.02em] text-ink sm:text-3xl">{title}</h1>
					<p className="text-sm leading-relaxed text-ink-muted">{subtitle}</p>
				</div>

				{children}
			</div>

			<p className="mt-6 text-xs text-ink/55">
				<Link href="/" className="hover:text-brand-teal hover:underline">
					&larr; Return to Marvellous Light Family CIC website
				</Link>
			</p>
		</main>
	);
}
