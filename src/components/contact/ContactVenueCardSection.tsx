import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { AboutReveal } from "@/components/about/AboutReveal";
import { FramedSection } from "@/components/design-system";

export interface ContactVenueCardSectionProps {
	contactPhone: string;
	contactEmail: string;
	venueName: string;
	venueAddress: string;
	openingHours: string;
	lotteryAttributionText: string;
}

/**
 * Roveia-matched inset white card sitting on `#F2F2F2` smoke surface
 * presenting clean direct contact details, weekly Hub hours, and funder credit.
 */
export function ContactVenueCardSection({
	contactPhone,
	contactEmail,
	venueName,
	venueAddress,
	openingHours,
	lotteryAttributionText,
}: ContactVenueCardSectionProps) {
	const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
		`${venueName}, ${venueAddress}`,
	)}`;

	return (
		<FramedSection surface="smoke">
			<AboutReveal>
				<div
					data-reveal
					className="mx-auto max-w-[1280px] rounded-[24px] bg-white p-7 sm:p-10 lg:p-12"
				>
					<p className="text-center text-base font-normal tracking-[-0.015em] text-ink/60 sm:text-lg">
						Direct contact &amp; weekly hub details
					</p>

					<div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
						<div>
							<span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-teal uppercase">
								<Phone className="size-3.5" aria-hidden="true" />
								<span>Phone</span>
							</span>
							<a
								href={`tel:${contactPhone.replace(/\s+/g, "")}`}
								className="mt-2.5 block text-base font-medium text-ink transition-colors hover:text-brand-navy"
							>
								{contactPhone}
							</a>
							<p className="mt-1 text-xs text-ink/60">Call or message during daytime hours</p>
						</div>

						<div>
							<span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-teal uppercase">
								<Mail className="size-3.5" aria-hidden="true" />
								<span>Email</span>
							</span>
							<a
								href={`mailto:${contactEmail}`}
								className="mt-2.5 block break-all text-base font-medium text-ink transition-colors hover:text-brand-navy"
							>
								{contactEmail}
							</a>
							<p className="mt-1 text-xs text-ink/60">Replies within 2 working days</p>
						</div>

						<div>
							<span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-teal uppercase">
								<MapPin className="size-3.5" aria-hidden="true" />
								<span>Venue</span>
							</span>
							<p className="mt-2.5 text-base font-medium text-ink">{venueName}</p>
							<p className="mt-1 text-xs leading-relaxed text-ink/60">{venueAddress}</p>
							<a
								href={mapsUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-teal hover:underline"
							>
								<span>Get Directions</span>
								<ExternalLink className="size-3" aria-hidden="true" />
							</a>
						</div>

						<div>
							<span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-brand-teal uppercase">
								<Clock className="size-3.5" aria-hidden="true" />
								<span>Weekly Sessions</span>
							</span>
							<p className="mt-2.5 text-base font-medium text-ink">Thursdays &amp; Fridays</p>
							<p className="mt-1 text-xs leading-relaxed text-ink/60">{openingHours}</p>
						</div>
					</div>

					<p className="mt-10 border-t border-ink/8 pt-6 text-center text-xs text-ink/55 sm:text-sm">
						{lotteryAttributionText} &bull; Open to Birmingham families with or without a formal
						diagnosis
					</p>
				</div>
			</AboutReveal>
		</FramedSection>
	);
}
