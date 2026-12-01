import { desc } from "drizzle-orm";
import { Suspense } from "react";
import { MediaLibraryClient } from "@/components/admin/media/MediaLibraryClient";
import { db, hasLiveDatabaseUrl } from "@/db";
import { mediaAssets } from "@/db/schema/cms";
import AdminProtectedLoading from "../loading";

async function AdminMediaContent() {
	const assets = hasLiveDatabaseUrl()
		? await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt))
		: [];

	return (
		<div className="mx-auto max-w-[1280px] space-y-6">
			<div>
				<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
					Media Assets
				</p>
				<h1 className="mt-1 text-2xl font-normal tracking-tight text-ink sm:text-3xl">
					Signed Cloudinary Media Library
				</h1>
				<p className="mt-1 text-sm text-ink-muted">
					Upload photos, videos and family welcome sheets directly into organized Cloudinary folders
					with required accessibility alt text.
				</p>
			</div>

			<MediaLibraryClient initialAssets={assets} />
		</div>
	);
}

/** Authenticated Cloudinary Media Library management route. */
export default function AdminMediaPage() {
	return (
		<Suspense fallback={<AdminProtectedLoading />}>
			<AdminMediaContent />
		</Suspense>
	);
}
