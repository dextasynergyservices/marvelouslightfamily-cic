import { describe, expect, it } from "vitest";
import {
	SEED_BLOG_CATEGORIES,
	SEED_BLOG_POST,
	SEED_EVENTS,
	SEED_NAVIGATION,
	SEED_PAGES,
	SEED_PROGRAMME,
	SEED_SERVICES,
	SEED_SITE_SETTINGS,
} from "@/db/seed-data";
import { pageSectionContentSchema } from "@/lib/validators/sections";

describe("Phase 1 CMS Seed Data Integrity", () => {
	it("includes all 7 official services including SEND Support Staff verbatim description", () => {
		expect(SEED_SERVICES).toHaveLength(7);
		const sendStaff = SEED_SERVICES.find((service) => service.slug === "send-support-staff");
		expect(sendStaff).toBeDefined();
		expect(sendStaff?.title).toBe("SEND Support Staff");
		expect(sendStaff?.shortDescription).toContain("recruits, employs, trains and supplies");
		expect(sendStaff?.shortDescription).toContain("non-clinical support");
		expect(sendStaff?.shortDescription).toContain(
			"family homes, schools, nurseries and community settings",
		);
	});

	it("includes Safeguarding and Privacy Notice links in the global footer config", () => {
		const footer = SEED_NAVIGATION.find((item) => item.key === "footer");
		const allFooterLinks = (footer?.footerColumnsJson ?? []).flatMap((col) => col.links);

		expect(allFooterLinks).toContainEqual({ label: "Safeguarding", href: "/safeguarding" });
		expect(allFooterLinks).toContainEqual({ label: "Privacy Notice", href: "/privacy" });
	});

	it("uses top-level /blog, /events, and /programmes routes under Resources megamenu", () => {
		const resources = SEED_NAVIGATION.find((item) => item.key === "resources_megamenu");
		const hrefs = (resources?.resourceCardsJson ?? []).map((card) => card.href);

		expect(hrefs).toEqual(["/blog", "/events", "/programmes"]);
	});

	it("validates every seeded page section against Zod v4 section schemas", () => {
		const home = SEED_PAGES.find((page) => page.slug === "home");
		expect(home?.sections).toHaveLength(9);

		for (const page of SEED_PAGES) {
			for (const section of page.sections) {
				const parsed = pageSectionContentSchema.safeParse(section.content);
				expect(parsed.success, `${page.slug}:${section.sectionKey}`).toBe(true);
			}
		}
	});

	it("seeds Brilliant Minds Family Hub weekly programme and upcoming events with dynamic form fields and zero past launch dates", () => {
		const serialized = JSON.stringify({
			SEED_SITE_SETTINGS,
			SEED_NAVIGATION,
			SEED_SERVICES,
			SEED_PAGES,
			SEED_PROGRAMME,
			SEED_EVENTS,
			SEED_BLOG_CATEGORIES,
			SEED_BLOG_POST,
		});

		expect(serialized).not.toContain("24 Sept 2026");
		expect(serialized).not.toContain("24 September 2026");
		expect(serialized).not.toContain("2026-09-24");

		expect(SEED_PROGRAMME.slug).toBe("brilliant-minds-family-hub");
		expect(SEED_PROGRAMME.scheduleText).toContain("Thursdays & Fridays, 4:00 PM – 6:00 PM");
		expect(SEED_PROGRAMME.venueText).toContain("371 Kings Rd, Kingstanding, Birmingham B44 0TF");
		expect(SEED_PROGRAMME.formFields.length).toBeGreaterThanOrEqual(3);

		expect(SEED_EVENTS.length).toBeGreaterThanOrEqual(2);
		for (const event of SEED_EVENTS) {
			expect(event.formFields.length).toBeGreaterThanOrEqual(1);
		}
	});
});
