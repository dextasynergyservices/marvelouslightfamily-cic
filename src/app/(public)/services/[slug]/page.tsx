import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ServiceDetailHeroSection } from "@/components/services/ServiceDetailHeroSection";
import { ServiceExploreOthersSection } from "@/components/services/ServiceExploreOthersSection";
import { ServiceFaqSection } from "@/components/services/ServiceFaqSection";
import { ServiceIncludedSection } from "@/components/services/ServiceIncludedSection";
import { ServiceProcessStepsSection } from "@/components/services/ServiceProcessStepsSection";
import { ServiceRelatedEventsSection } from "@/components/services/ServiceRelatedEventsSection";
import { VacancySection } from "@/components/services/VacancySection";
import { resolveAllPublishedServices, resolveServiceDetailBySlug } from "@/lib/queries/page-data";
import { SEND_SERVICE_SLUG } from "@/lib/send-vacancy";

export async function generateStaticParams() {
	const services = await resolveAllPublishedServices();
	return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const result = await resolveServiceDetailBySlug(slug);
	if (!result) {
		return { title: "Service Not Found" };
	}

	return {
		title: result.service.seoTitle ?? result.service.title,
		description: result.service.seoDescription ?? result.service.shortDescription,
	};
}

function ServiceDetailSkeleton() {
	return (
		<div className="space-y-2 px-3 pt-3 sm:px-4 sm:pt-4">
			<div className="min-h-[65vh] w-full animate-pulse rounded-[24px] bg-smoke sm:rounded-[32px]" />
		</div>
	);
}

async function ServiceDetailContent({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const [result, allServices] = await Promise.all([
		resolveServiceDetailBySlug(slug),
		resolveAllPublishedServices(),
	]);

	if (!result) {
		notFound();
	}

	const otherServices = allServices.filter((s) => s.slug !== result.service.slug);

	return (
		<div className="space-y-2">
			<ServiceDetailHeroSection service={result.service} />
			{result.service.slug === SEND_SERVICE_SLUG && (
				<VacancySection vacancy={result.service.detailSectionsJson?.vacancy} />
			)}
			<ServiceIncludedSection service={result.service} />
			<ServiceProcessStepsSection
				serviceTitle={result.service.title}
				isSendStaff={result.service.slug === "send-support-staff"}
			/>
			<ServiceRelatedEventsSection
				serviceTitle={result.service.title}
				events={result.relatedEvents}
			/>
			<ServiceFaqSection serviceTitle={result.service.title} faqs={result.service.faqsJson} />
			<ServiceExploreOthersSection services={otherServices} />
		</div>
	);
}

/** Dynamic Service detail page (`/services/[slug]`) composed cleanly inside `<Suspense>` for instant navigation. */
export default function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
	return (
		<Suspense fallback={<ServiceDetailSkeleton />}>
			<ServiceDetailContent params={params} />
		</Suspense>
	);
}
