import { act, cleanup, render } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { AdminMobileEditorDrawer } from "@/components/admin/AdminMobileEditorDrawer";

function SelectedSection() {
	const [open, setOpen] = useState(true);
	return (
		<AdminMobileEditorDrawer open={open} title="Section" onClose={() => setOpen(false)}>
			Editor fields
		</AdminMobileEditorDrawer>
	);
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	document.body.style.overflow = "";
});

it("keeps the desktop page scrollable after selecting a section", () => {
	const desktop = window.matchMedia("(min-width: 64rem)");
	vi.spyOn(window, "matchMedia").mockReturnValue({ ...desktop, matches: true });
	document.body.style.overflow = "auto";
	render(<SelectedSection />);
	expect(document.body.style.overflow).toBe("auto");
});

it("releases the mobile drawer scroll lock when switching to the desktop editor", () => {
	const query = window.matchMedia("(min-width: 64rem)");
	const events = new EventTarget();
	vi.spyOn(window, "matchMedia").mockReturnValue({
		...query,
		matches: false,
		addEventListener: events.addEventListener.bind(events),
		removeEventListener: events.removeEventListener.bind(events),
	});
	render(<SelectedSection />);
	expect(document.body.style.overflow).toBe("hidden");
	act(() => {
		events.dispatchEvent(Object.assign(new Event("change"), { matches: true }));
	});
	expect(document.body.style.overflow).toBe("");
});
