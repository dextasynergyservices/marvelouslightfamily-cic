import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DynamicRegistrationForm } from "@/components/forms/DynamicRegistrationForm";
import { EventDetailContent } from "@/components/resources/EventDetailContent";
import { resolveEventDetailBySlug, resolveEventsListing } from "@/lib/queries/resources";

export async function generateStaticParams() {
	const events = await resolveEventsListing();
	return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const found = await resolveEventDetailBySlug(slug);
	if (!found) {
		return { title: "Event Not Found" };
	}

	return {
		title: found.event.seoTitle ?? found.event.title,
		description: found.event.seoDescription ?? found.event.summary,
	};
}

async function EventDetailBody({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const found = await resolveEventDetailBySlug(slug);
	if (!found) {
		notFound();
	}

	const { event, formFields } = found;

	return (
		<section className="bg-white px-4 pt-28 pb-16 sm:px-8 sm:pt-36 sm:pb-24 lg:px-14">
			<div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
				<div className="lg:col-span-8">
					<EventDetailContent event={event} />
				</div>

				<div className="lg:col-span-4">
					<DynamicRegistrationForm
						kind="event"
						slug={event.slug}
						title={event.title}
						registrationEnabled={event.registrationEnabled}
						capacity={event.capacity}
						initialRemainingSpots={event.remainingSpots}
						waitlistEnabled={event.waitlistEnabled}
						formFields={formFields}
						recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
					/>
				</div>
			</div>
		</section>
	);
}

/** Dynamic event registration detail route (`/events/[slug]`) with sticky Roveia sidebar form. */
export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
	return (
		<Suspense fallback={<div className="min-h-[75vh] bg-white pt-32" />}>
			<EventDetailBody params={params} />
		</Suspense>
	);
}
