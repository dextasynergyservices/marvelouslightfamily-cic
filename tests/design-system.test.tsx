import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Heart } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	AccentHeadline,
	CalmModeToggle,
	FadeMaskImage,
	FramedSection,
	MetricBadge,
	PillButton,
	ServiceTagPill,
} from "@/components/design-system";
import { HeroExpandingSection } from "@/components/home/HeroExpandingSection";
import { CalmModeProvider } from "@/components/providers/CalmModeProvider";

describe("Design System primitives", () => {
	afterEach(() => {
		cleanup();
		window.localStorage.clear();
	});

	it("highlights accentPhrase safely and forwards data attributes without applying them to accent span", () => {
		const { container } = render(
			<AccentHeadline
				as="h1"
				size="display"
				text="Creating spaces where every child thrives"
				accentPhrase="EVERY CHILD"
				accentTone="teal"
				data-hero-ink=""
			/>,
		);

		const heading = screen.getByRole("heading", { level: 1 });
		expect(heading).toHaveTextContent("Creating spaces where every child thrives");
		expect(heading).toHaveAttribute("data-hero-ink", "");
		const highlighted = container.querySelector("span.text-brand-teal");
		expect(highlighted).toHaveTextContent("every child");
		expect(highlighted).not.toHaveAttribute("data-hero-ink");
	});

	it("renders PillButton as Next Link when href is passed or button when onClick is passed", () => {
		const onClick = vi.fn();
		render(
			<div>
				<PillButton href="/services" variant="primary" showArrow>
					Explore Services
				</PillButton>
				<PillButton onClick={onClick} variant="gold">
					Save Action
				</PillButton>
			</div>,
		);

		const link = screen.getByRole("link", { name: /Explore Services/i });
		expect(link).toHaveAttribute("href", "/services");

		const button = screen.getByRole("button", { name: /Save Action/i });
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("renders FramedSection, ServiceTagPill, MetricBadge, and FadeMaskImage placeholder", () => {
		render(
			<FramedSection surface="ice">
				<ServiceTagPill label="No diagnosis required" tone="gold" icon={Heart} />
				<MetricBadge value="Thursdays & Fridays" label="4:00 PM – 6:00 PM" />
				<FadeMaskImage src={null} alt="Brilliant Minds play space" />
			</FramedSection>,
		);

		expect(screen.getByText("No diagnosis required")).toBeInTheDocument();
		expect(screen.getByText("Thursdays & Fridays")).toBeInTheDocument();
		expect(screen.getByText("Brilliant Minds play space")).toBeInTheDocument();
	});

	it("toggles Calm Mode and persists state in localStorage", () => {
		render(
			<CalmModeProvider>
				<CalmModeToggle />
			</CalmModeProvider>,
		);

		const toggle = screen.getByRole("button", { name: /Calm Mode/i });
		expect(toggle).toHaveAttribute("aria-pressed", "false");

		fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-pressed", "true");
		expect(window.localStorage.getItem("mlfcic-calm-mode")).toBe("true");
		expect(document.documentElement.dataset.calmMode).toBe("true");
	});

	it("renders HeroExpandingSection cleanly without removed schedule/venue badge clutter", () => {
		render(
			<CalmModeProvider>
				<HeroExpandingSection />
			</CalmModeProvider>,
		);

		const heading = screen.getByRole("heading", {
			level: 1,
			name: /Creating spaces where every child is valued, supported and able to thrive/i,
		});
		expect(heading).toBeInTheDocument();
		expect(heading).toHaveAttribute("data-hero-ink", "");
		const highlighted = heading.querySelector("span.text-brand-teal");
		expect(highlighted).toHaveTextContent("every child");
		expect(highlighted).not.toHaveAttribute("data-hero-ink");
		expect(screen.getByRole("link", { name: /Get Started/i })).toHaveAttribute(
			"href",
			"/programmes/brilliant-minds-family-hub",
		);

		expect(screen.queryByText(/Now Open Weekly/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Thursdays & Fridays/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Ages 6–12/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Kingstanding B44 0TF/i)).not.toBeInTheDocument();
		expect(
			screen.queryByText(/Brilliant Minds Family Hub sensory, creative arts/i),
		).not.toBeInTheDocument();
	});
});
