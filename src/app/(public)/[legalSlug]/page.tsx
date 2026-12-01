import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AboutSectionsRenderer } from "@/components/about/AboutSectionsRenderer";
import { resolvePublishedPage } from "@/lib/queries/page-data";

const RESERVED_SYSTEM_SLUGS = new Set([
	"home",
	"about",
	"services",
	"contact",
	"blog",
	"events",
	"programmes",
	"design-system",
	"preview",
	"admin",
]);

export function generateStaticParams() {
	return [{ legalSlug: "safeguarding" }, { legalSlug: "privacy" }, { legalSlug: "terms" }];
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ legalSlug: string }>;
}): Promise<Metadata> {
	const { legalSlug } = await params;
	if (RESERVED_SYSTEM_SLUGS.has(legalSlug)) {
		return { title: "Page Not Found" };
	}

	const page = await resolvePublishedPage(legalSlug);
	if (!page) {
		return { title: "Page Not Found" };
	}

	return {
		title: page.seoTitle ?? page.title,
		description: page.seoDescription ?? undefined,
	};
}

async function LegalPageContent({ params }: { params: Promise<{ legalSlug: string }> }) {
	const { legalSlug } = await params;
	if (RESERVED_SYSTEM_SLUGS.has(legalSlug)) {
		notFound();
	}

	const page = await resolvePublishedPage(legalSlug);
	if (!page) {
		notFound();
	}

	return <AboutSectionsRenderer sections={page.sections} />;
}

/** Dynamic route serving legal pages (`/safeguarding`, `/privacy`, `/terms`) and custom CMS pages. */
export default function LegalOrCustomPage({ params }: { params: Promise<{ legalSlug: string }> }) {
	return (
		<Suspense fallback={<div className="min-h-[60vh] pt-28" />}>
			<LegalPageContent params={params} />
		</Suspense>
	);
}
