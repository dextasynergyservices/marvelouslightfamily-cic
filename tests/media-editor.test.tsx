import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CloudinaryPickerModal } from "@/components/admin/CloudinaryPickerModal";
import { HeroExpandingEditor } from "@/components/admin/SectionEditors/HeroAndCtaEditors";
import type { PageSectionContent } from "@/lib/validators/sections";

type HeroExpandingData = Extract<PageSectionContent, { sectionType: "hero_expanding" }>;

const INITIAL_HERO: HeroExpandingData = {
	sectionType: "hero_expanding",
	headline: "Welcome families",
	subcopy: "Safe spaces",
	primaryCta: { label: "Join", href: "/programmes" },
	highlightBadge: { label: "Inclusive", value: "100%", caption: "SEND spaces" },
	media: { url: "", alt: "Initial alt", kind: "video" },
	trustBarLabel: "Trusted by:",
	trustPartners: [{ name: "Community" }],
};

function HeroEditorHarness() {
	const [hero, setHero] = useState<HeroExpandingData>(INITIAL_HERO);
	return (
		<div>
			<HeroExpandingEditor data={hero} onChange={setHero} />
			<output data-testid="hero-state">{JSON.stringify(hero.media)}</output>
		</div>
	);
}

describe("Hero Media Selection, Inline Removal & Media Picker Confirmation", () => {
	const originalFetch = global.fetch;

	afterEach(() => {
		global.fetch = originalFetch;
		vi.restoreAllMocks();
	});

	it("updates Hero media url, alt, and kind atomically without stale-closure overwrite and supports Remove", async () => {
		global.fetch = vi.fn(
			async () =>
				new Response(
					JSON.stringify({
						assets: [
							{
								id: "asset-img-1",
								publicId: "mlfcic/hero/sample",
								secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg",
								resourceType: "image",
								format: "jpg",
								width: 1200,
								height: 800,
								bytes: 120000,
								folder: "mlfcic/hero",
								altText: "Children painting together",
								caption: null,
								uploadedBy: null,
								createdAt: new Date().toISOString(),
							},
						],
					}),
					{ status: 200, headers: { "Content-Type": "application/json" } },
				),
		) as unknown as typeof fetch;

		render(<HeroEditorHarness />);

		fireEvent.click(screen.getAllByRole("button", { name: /Choose Media/i })[0]);

		const cardPickButton = await screen.findByRole("button", {
			name: "Select Children painting together",
		});
		fireEvent.click(cardPickButton);

		await waitFor(() => {
			expect(screen.getByTestId("hero-state").textContent).toContain(
				'"url":"https://res.cloudinary.com/demo/image/upload/v1/sample.jpg"',
			);
		});
		expect(screen.getByTestId("hero-state").textContent).toContain(
			'"alt":"Children painting together"',
		);
		expect(screen.getByTestId("hero-state").textContent).toContain('"kind":"image"');

		fireEvent.click(screen.getByRole("button", { name: /Remove Hero Showcase Media URL/i }));
		expect(screen.getByTestId("hero-state").textContent).toContain('"url":""');
	});

	it("requires confirmation dialog before deleting an asset inside CloudinaryPickerModal", async () => {
		const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
			if (init?.method === "DELETE") {
				return new Response(JSON.stringify({ ok: true }), {
					status: 200,
					headers: { "Content-Type": "application/json" },
				});
			}
			return new Response(
				JSON.stringify({
					assets: [
						{
							id: "asset-del-1",
							publicId: "mlfcic/events/flyer",
							secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/flyer.jpg",
							resourceType: "image",
							format: "jpg",
							width: 800,
							height: 600,
							bytes: 50000,
							folder: "mlfcic/events",
							altText: "Event Flyer Photo",
							caption: null,
							uploadedBy: null,
							createdAt: new Date().toISOString(),
						},
					],
				}),
				{ status: 200, headers: { "Content-Type": "application/json" } },
			);
		});
		global.fetch = fetchMock as unknown as typeof fetch;

		const onDeletedAsset = vi.fn();
		render(
			<CloudinaryPickerModal
				open
				onClose={vi.fn()}
				onSelect={vi.fn()}
				onDeletedAsset={onDeletedAsset}
			/>,
		);

		const trashButton = await screen.findByRole("button", { name: "Delete Event Flyer Photo" });
		fireEvent.click(trashButton);

		// Should open confirmation dialog first and NOT have called DELETE yet
		expect(await screen.findByText("Delete media asset?")).toBeInTheDocument();
		expect(fetchMock).toHaveBeenCalledTimes(1);

		fireEvent.click(screen.getByRole("button", { name: "Delete Asset" }));

		await waitFor(() => {
			expect(onDeletedAsset).toHaveBeenCalledWith(
				"https://res.cloudinary.com/demo/image/upload/v1/flyer.jpg",
			);
		});
	});
});
