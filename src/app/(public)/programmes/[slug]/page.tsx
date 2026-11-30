import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DynamicRegistrationForm } from "@/components/forms/DynamicRegistrationForm";
import { ProgrammeDetailContent } from "@/components/resources/ProgrammeDetailContent";
import { resolveProgrammeDetailBySlug, resolveProgrammesListing } from "@/lib/queries/resources";

export async function generateStaticParams() {
	const programmes = await resolveProgrammesListing();
	return programmes.map((programme) => ({ slug: programme.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const found = await resolveProgrammeDetailBySlug(slug);
	if (!found) {
		return { title: "Programme Not Found" };
	}

	return {
		title: found.programme.seoTitle ?? found.programme.title,
		description: found.programme.seoDescription ?? found.programme.summary,
	};
}

async function ProgrammeDetailBody({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const found = await resolveProgrammeDetailBySlug(slug);
	if (!found) {
		notFound();
	}

	const { programme, formFields, linkedEvents } = found;

	return (
		<section className="bg-white px-4 pt-28 pb-16 sm:px-8 sm:pt-36 sm:pb-24 lg:px-14">
			<div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
				<div className="lg:col-span-8">
					<ProgrammeDetailContent programme={programme} linkedEvents={linkedEvents} />
				</div>

				<div className="lg:col-span-4">
					<DynamicRegistrationForm
						kind="programme"
						slug={programme.slug}
						title={programme.title}
						registrationEnabled={programme.registrationEnabled}
						capacity={programme.capacity}
						initialRemainingSpots={programme.remainingSpots}
						waitlistEnabled={programme.waitlistEnabled}
						formFields={formFields}
						recaptchaSiteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
					/>
				</div>
			</div>
		</section>
	);
}

/** Dynamic programme registration detail route (`/programmes/[slug]`) with `68%/30%` sticky registration sidebar. */
export default function ProgrammeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
	return (
		<Suspense fallback={<div className="min-h-[75vh] bg-white pt-32" />}>
			<ProgrammeDetailBody params={params} />
		</Suspense>
	);
}
