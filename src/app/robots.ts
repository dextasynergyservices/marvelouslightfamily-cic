import type { MetadataRoute } from "next";
import { getEmailAppUrl } from "@/lib/email/url";

export default function robots(): MetadataRoute.Robots {
	const baseUrl = getEmailAppUrl();

	return {
		rules: [
			{
				userAgent: "*",
				allow: "/",
				disallow: ["/admin/", "/api/", "/preview/", "/design-system"],
			},
		],
		sitemap: `${baseUrl}/sitemap.xml`,
	};
}
