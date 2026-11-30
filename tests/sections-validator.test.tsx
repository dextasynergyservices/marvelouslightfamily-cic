import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HomeSectionsRenderer } from "@/components/home/HomeSectionsRenderer";
import { CalmModeProvider } from "@/components/providers/CalmModeProvider";
import { SEED_PAGES, SEED_SERVICES } from "@/db/seed-data";
import { pageSectionContentSchema } from "@/lib/validators/sections";

const homePage = SEED_PAGES.find((page) => page.slug === "home");

const seededHomeSections = (homePage?.sections ?? []).map((section) => ({
	id: `seed-${section.sectionKey}`,
	sectionKey: section.sectionKey,
	sectionType: section.sectionType,
	isVisible: true,
	publishedContentJson: section.content as unknown as Record<string, unknown>,
}));

const seededServices = SEED_SERVICES.map((service) => ({
	id: `seed-${service.slug}`,
	slug: service.slug,
	title: service.title,
	shortDescription: service.shortDescription,
	iconName: service.iconName,
	activityPillsJson: service.activityPillsJson,
}));

describe("Phase 4 Page Sections Schema & HomeSectionsRenderer", () => {
	afterEach(() => {
		cleanup();
		window.localStorage.clear();
	});

	it("validates all seeded page section payloads across every page and rejects malformed JSON", () => {
		for (const page of SEED_PAGES) {
			for (const section of page.sections) {
				const parsed = pageSectionContentSchema.safeParse(section.content);
				expect(parsed.success).toBe(true);
			}
		}

		const malformed = pageSectionContentSchema.safeParse({
			sectionType: "hero_expanding",
			headline: "",
		});
		expect(malformed.success).toBe(false);

		const unknownType = pageSectionContentSchema.safeParse({
			sectionType: "non_existent_widget",
			foo: "bar",
		});
		expect(unknownType.success).toBe(false);
	});

	it("renders all 9 Home sections dynamically, skips invisible/malformed rows, and supports FAQ/Pillar interaction", () => {
		const sectionsWithEdgeCases = [
			...seededHomeSections,
			{
				id: "hidden-section",
				sectionKey: "hidden-cta",
				sectionType: "cta_banner",
				isVisible: false,
				publishedContentJson: {
					sectionType: "cta_banner",
					headline: "Should Not Render Because Hidden",
					subtitle: "Hidden subtitle",
					primaryCta: { label: "Hidden CTA", href: "/contact" },
				},
			},
			{
				id: "malformed-section",
				sectionKey: "broken-section",
				sectionType: "faq_split",
				isVisible: true,
				publishedContentJson: {
					sectionType: "faq_split",
					heading: "",
					items: "invalid-not-array",
				},
			},
		];

		render(
			<CalmModeProvider>
				<HomeSectionsRenderer sections={sectionsWithEdgeCases} services={seededServices} />
			</CalmModeProvider>,
		);

		// Section 1: Hero
		expect(
			screen.getByRole("heading", {
				level: 1,
				name: /Creating spaces where every child is valued, supported and able to thrive/i,
			}),
		).toBeInTheDocument();

		// Section 2: Who We Support
		expect(screen.getAllByText(/No Diagnosis Needed/i).length).toBeGreaterThan(0);

		// Section 3: Pillars & Values (interactive switching)
		const compassionButton = screen.getByRole("tab", { name: "Compassion" });
		fireEvent.click(compassionButton);
		expect(compassionButton).toHaveAttribute("aria-selected", "true");

		// Section 4: Featured Deck
		expect(
			screen.getByRole("heading", { level: 2, name: "Brilliant Minds Family Hub" }),
		).toBeInTheDocument();

		// Section 5: Services Track (including 7th service SEND Support Staff)
		expect(screen.getAllByText("SEND Support Staff").length).toBeGreaterThan(0);

		// Section 6: Child-Centred Approach
		expect(
			screen.getByRole("heading", { level: 2, name: /Our Child-Centred Approach/i }),
		).toBeInTheDocument();

		// Section 7: Community Impact
		expect(
			screen.getByRole("heading", {
				level: 2,
				name: /Building a community where every family belongs/i,
			}),
		).toBeInTheDocument();

		// Section 8: FAQ Split (interactive toggle)
		const firstFaqBtn = screen.getByRole("button", {
			name: /Does my child need a formal SEND diagnosis to attend\?/i,
		});
		expect(firstFaqBtn).toHaveAttribute("aria-expanded", "true");
		fireEvent.click(firstFaqBtn);
		expect(firstFaqBtn).toHaveAttribute("aria-expanded", "false");

		// Section 9: Final CTA
		expect(screen.getByRole("link", { name: /Get in Touch/i })).toHaveAttribute("href", "/contact");

		// Skipped edge cases
		expect(screen.queryByText("Should Not Render Because Hidden")).not.toBeInTheDocument();
	});
});
