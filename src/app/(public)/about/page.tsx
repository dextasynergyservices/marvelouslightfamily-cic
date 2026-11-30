import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutSectionsRenderer } from "@/components/about/AboutSectionsRenderer";
import { resolvePublishedPage } from "@/lib/queries/page-data";

export async function generateMetadata(): Promise<Metadata> {
	const page = await resolvePublishedPage("about");
	return {
		title: page?.seoTitle ?? "About Us",
		description: page?.seoDescription ?? undefined,
	};
}

/** Dynamic About page (`/about`) composed cleanly from CMS-controlled `page_sections`. */
export default async function AboutPage() {
	const page = await resolvePublishedPage("about");
	if (!page) {
		notFound();
	}

	return <AboutSectionsRenderer sections={page.sections} />;
}
