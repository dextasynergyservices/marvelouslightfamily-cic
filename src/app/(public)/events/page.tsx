import type { Metadata } from "next";
import { Suspense } from "react";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { EventsFilterGrid } from "@/components/resources/EventsFilterGrid";
import { ResourceListingHero } from "@/components/resources/ResourceListingHero";
import { resolvePublishedPage } from "@/lib/queries/page-data";
import { resolveEventsListing } from "@/lib/queries/resources";

export async function generateMetadata(): Promise<Metadata> {
	const page = await resolvePublishedPage("events");
	return {
		title: page?.seoTitle ?? "Upcoming Events & Parent Workshops",
		description: page?.seoDescription ?? undefined,
	};
}

/** Top-level `/events` listing route matching Roveia pill filters and clean card grid. */
export default async function EventsListingPage() {
	const events = await resolveEventsListing();

	return (
		<div className="bg-smoke">
			<ResourceListingHero
				eyebrow="Community Calendar"
				headline="Upcoming Workshops & Inclusive Events"
				accentPhrase="Inclusive Events"
				subtitle="Reserve places online with instant confirmation, live seat availability, calendar invites and upfront sensory access details."
			/>

			<Suspense fallback={<div className="mx-auto min-h-[360px] max-w-[1200px] px-4 pb-16" />}>
				<EventsFilterGrid initialEvents={events} />
			</Suspense>

			<FinalCtaSection
				data={{
					sectionType: "cta_banner",
					headline: "Looking for regular weekly sessions for your child?",
					accentPhrase: "weekly sessions",
					subtitle:
						"Brilliant Minds Family Hub runs every Thursday and Friday from 4:00 PM to 6:00 PM in Kingstanding.",
					primaryCta: {
						label: "Explore the Hub",
						href: "/programmes/brilliant-minds-family-hub",
					},
				}}
			/>
		</div>
	);
}
