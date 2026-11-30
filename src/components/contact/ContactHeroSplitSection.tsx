import { Mail, MapPin, Phone } from "lucide-react";
import type { z } from "zod";
import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline } from "@/components/design-system";
import type { contactSplitSchema } from "@/lib/validators/sections";
import { ContactDarkForm } from "./ContactDarkForm";

export type ContactSplitContent = z.infer<typeof contactSplitSchema>;

export interface ContactHeroSplitSectionProps {
	data: ContactSplitContent;
	contactPhone: string;
	contactEmail: string;
	venueName: string;
	venueAddress: string;
	recaptchaSiteKey?: string;
}

/**
 * Roveia `/get-started` matched split Contact Hero: diagonal architectural silver-blue
 * surface, white eyebrow badge, large Manrope display H1, muted secondary subheading,
 * anchored bottom intro & quick links left, and pure black single-column form card right.
 */
export function ContactHeroSplitSection({
	data,
	contactPhone,
	contactEmail,
	venueName,
	venueAddress,
	recaptchaSiteKey,
}: ContactHeroSplitSectionProps) {
	const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
		`${venueName}, ${venueAddress}`,
	)}`;

	return (
		<section className="px-3 pt-3 pb-2 sm:px-4 sm:pt-4">
			<AboutReveal>
				<div className="w-full rounded-[24px] bg-[linear-gradient(135deg,#F7FBFB_0%,#EEF8FA_34%,#DCF1F5_54%,#F4FBFD_68%,#CBEAF0_100%)] px-5 pt-28 pb-10 sm:rounded-[32px] sm:px-10 sm:pt-36 sm:pb-14 lg:px-14">
					<div className="mx-auto grid max-w-[1280px] grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
						<div data-reveal className="flex flex-col justify-between gap-8 lg:col-span-7">
							<div>
								<span className="inline-flex w-fit items-center rounded-[10px] border border-brand-sky/35 bg-white px-4 py-2 text-xs font-medium text-ink shadow-2xs sm:text-sm">
									{data.badgeText}
								</span>

								<AccentHeadline
									as="h1"
									size="display"
									text={data.headline}
									accentPhrase={data.accentPhrase}
									accentTone="teal"
									className="mt-6 text-[35px] leading-[1.15] font-normal tracking-[-0.02em] text-ink sm:text-[52px] lg:text-[68px] lg:leading-[1.14]"
								/>

								<p className="mt-5 text-[24px] leading-[1.3] font-normal tracking-[-0.02em] text-ink/40 sm:text-[30px] lg:text-[34px]">
									Your Family&apos;s Journey Starts Today.
								</p>
							</div>

							<div>
								<p className="max-w-[500px] text-[18px] leading-[1.4] font-normal text-ink sm:text-[20px]">
									{data.intro}
								</p>

								<div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink/70">
									<a
										href={`tel:${contactPhone.replace(/\s+/g, "")}`}
										className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-brand-navy"
									>
										<Phone className="size-3.5 text-brand-teal" aria-hidden="true" />
										<span>{contactPhone}</span>
									</a>

									<a
										href={`mailto:${contactEmail}`}
										className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-brand-navy"
									>
										<Mail className="size-3.5 text-brand-teal" aria-hidden="true" />
										<span>{contactEmail}</span>
									</a>

									<a
										href={mapsUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-brand-navy"
									>
										<MapPin className="size-3.5 text-brand-teal" aria-hidden="true" />
										<span>Kingstanding, B44 0TF</span>
									</a>
								</div>
							</div>
						</div>

						<div data-reveal className="lg:col-span-5">
							<ContactDarkForm recaptchaSiteKey={recaptchaSiteKey} />
						</div>
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
