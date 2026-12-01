import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionStudio } from "@/components/admin/SectionStudio";
import { getAdminPageStudioBySlug } from "@/lib/admin/pages";
import AdminProtectedLoading from "../../loading";

export const metadata: Metadata = {
	title: "Section Studio | Admin",
};

async function PageStudioContent({ params }: { params: Promise<{ pageKey: string }> }) {
	const { pageKey } = await params;
	const studio = await getAdminPageStudioBySlug(pageKey);
	if (!studio) {
		notFound();
	}

	return <SectionStudio initialPage={studio.page} initialSections={studio.sections} />;
}

export default function AdminPageStudioPage({ params }: { params: Promise<{ pageKey: string }> }) {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<PageStudioContent params={params} />
		</Suspense>
	);
}
