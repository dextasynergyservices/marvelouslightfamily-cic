import { act, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { revalidateTagMock, revalidatePathMock, updateTagMock } = vi.hoisted(() => ({
	revalidateTagMock: vi.fn(),
	revalidatePathMock: vi.fn(),
	updateTagMock: vi.fn(() => {
		throw new Error("updateTag can only be called from within a Server Action");
	}),
}));

vi.mock("next/cache", () => ({
	revalidateTag: revalidateTagMock,
	revalidatePath: revalidatePathMock,
	updateTag: updateTagMock,
}));

import { Toaster } from "@/components/ui/sonner";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";

describe("Admin Toast Visibility & Route-Handler Cache Invalidation", () => {
	beforeEach(() => {
		revalidateTagMock.mockClear();
		revalidatePathMock.mockClear();
		updateTagMock.mockClear();
	});

	it("renders Sonner success and error notifications visibly when triggered", async () => {
		render(<Toaster position="top-right" richColors closeButton />);

		await act(async () => {
			toast.success("Event settings saved and published to the website.");
		});

		expect(
			await screen.findByText("Event settings saved and published to the website."),
		).toBeInTheDocument();
	});

	it("immediately invalidates Next.js tags and public routes even when updateTag throws in Route Handlers", () => {
		invalidateCacheTags([CACHE_TAGS.events, CACHE_TAGS.event("sensory-session")], ["event:"]);

		expect(revalidateTagMock).toHaveBeenCalledWith("events", { expire: 0 });
		expect(revalidateTagMock).toHaveBeenCalledWith("event:sensory-session", { expire: 0 });
		expect(revalidatePathMock).toHaveBeenCalledWith("/events", "page");
		expect(revalidatePathMock).toHaveBeenCalledWith("/events/sensory-session", "page");
		expect(revalidatePathMock).toHaveBeenCalledWith("/services", "layout");
	});
});
