import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { FooterColumn } from "@/db/schema/cms";
import { WORK_WITH_US_HREF } from "@/lib/send-vacancy";
import { BrandWordmark } from "./BrandWordmark";
import { CopyrightYear } from "./CopyrightYear";
import { FooterCtaBanner } from "./FooterCtaBanner";

export interface CloudWaveFooterProps {
	siteName: string;
	logoUrl?: string | null;
	logoAlt?: string;
	venueName: string;
	venueAddress: string;
	contactPhone: string;
	contactEmail: string;
	lotteryAttributionText: string;
	columns: FooterColumn[];
	ctaLabel?: string | null;
	ctaHref?: string | null;
}

/**
 * Full-bleed Roveia-matched Cloud-Wave Footer:
 * pure white upper CTA zone melting seamlessly into organic blurred sky-blue
 * cloud waves across the lower band, with minimal left brand + icons and
 * a crisp 3-column horizontal link grid on the right (including `/safeguarding` & `/privacy`).
 */
export function CloudWaveFooter({
	siteName,
	logoUrl,
	logoAlt,
	venueName,
	venueAddress,
	contactPhone,
	contactEmail,
	lotteryAttributionText,
	columns,
	ctaLabel,
	ctaHref,
}: CloudWaveFooterProps) {
	const hasSafeguarding = columns.some((col) =>
		col.links.some((link) => link.href === "/safeguarding"),
	);
	const hasPrivacy = columns.some((col) => col.links.some((link) => link.href === "/privacy"));

	return (
		<footer className="relative w-full overflow-hidden bg-white pt-6">
			{/* Organic Animated Gaussian-Blurred Brand Mist Backdrop */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] overflow-hidden"
			>
				<div className="cloud-wave-aura absolute inset-0" />
				<div className="animate-cloud-a absolute -bottom-24 -left-[8%] h-72 w-[56%] rounded-[100%] bg-[#13a5b8]/30 blur-[72px]" />
				<div className="animate-cloud-b absolute right-[18%] -bottom-16 h-64 w-[42%] rounded-[100%] bg-[#77498a]/25 blur-[68px]" />
				<div className="animate-cloud-c absolute -right-[10%] -bottom-24 h-80 w-[55%] rounded-[100%] bg-[#e65376]/22 blur-[76px]" />
				<div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/35 to-transparent" />
			</div>

			<div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-10">
				<FooterCtaBanner ctaLabel={ctaLabel} ctaHref={ctaHref} />

				<div className="flex flex-col justify-between gap-10 pt-8 pb-10 lg:flex-row lg:items-end lg:pt-14 lg:pb-12">
					{/* Bottom-Left: Official Logo, Quiet Contact Icons & Copyright */}
					<div className="space-y-4">
						<BrandWordmark siteName={siteName} logoUrl={logoUrl} logoAlt={logoAlt} />

						<div className="flex items-center gap-4 text-ink">
							<a
								href={`tel:${contactPhone.replace(/\s+/g, "")}`}
								aria-label={`Call ${contactPhone}`}
								title={contactPhone}
								className="rounded-full p-1 transition-colors hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
							>
								<Phone className="size-4" aria-hidden="true" />
							</a>
							<a
								href={`mailto:${contactEmail}`}
								aria-label={`Email ${contactEmail}`}
								title={contactEmail}
								className="rounded-full p-1 transition-colors hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
							>
								<Mail className="size-4" aria-hidden="true" />
							</a>
							<Link
								href="/contact"
								aria-label={`${venueName}, ${venueAddress}`}
								title={`${venueName}, ${venueAddress}`}
								className="rounded-full p-1 transition-colors hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
							>
								<MapPin className="size-4" aria-hidden="true" />
							</Link>
						</div>

						<p className="text-xs text-ink/55">
							<span>
								&copy; <CopyrightYear /> {siteName}.
							</span>{" "}
							<span>{lotteryAttributionText}</span>
						</p>
					</div>

					{/* Bottom-Right: Compact 3-Column Horizontal Link Grid */}
					<div className="grid grid-cols-3 gap-6 sm:gap-12">
						{columns.slice(0, 3).map((column, colIndex) => (
							<div key={column.id} className="min-w-0">
								<h3 className="text-xs font-normal text-ink/45 sm:text-sm">{column.heading}:</h3>
								<ul className="mt-3 space-y-2">
									{column.links.map((link) => {
										const FooterLink = link.href === WORK_WITH_US_HREF ? "a" : Link;
										return (
											<li key={`${column.id}-${link.href}`}>
												<FooterLink
													href={link.href}
													className="block text-xs font-normal text-ink transition-colors hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky sm:text-sm"
												>
													{link.label}
												</FooterLink>
											</li>
										);
									})}
									{colIndex === 2 && !hasSafeguarding ? (
										<li>
											<Link
												href="/safeguarding"
												className="block text-xs font-normal text-ink transition-colors hover:text-brand-teal sm:text-sm"
											>
												Safeguarding
											</Link>
										</li>
									) : null}
									{colIndex === 2 && !hasPrivacy ? (
										<li>
											<Link
												href="/privacy"
												className="block text-xs font-normal text-ink transition-colors hover:text-brand-teal sm:text-sm"
											>
												Privacy Notice
											</Link>
										</li>
									) : null}
								</ul>
							</div>
						))}
					</div>
				</div>
			</div>
		</footer>
	);
}
