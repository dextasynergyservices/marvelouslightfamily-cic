import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CloudWaveFooter } from "@/components/layout/CloudWaveFooter";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { CalmModeProvider } from "@/components/providers/CalmModeProvider";
import { SEED_NAVIGATION, SEED_SERVICES, SEED_SITE_SETTINGS } from "@/db/seed-data";

const headerNav = SEED_NAVIGATION.find((item) => item.key === "header");
const servicesNav = SEED_NAVIGATION.find((item) => item.key === "services_megamenu");
const resourcesNav = SEED_NAVIGATION.find((item) => item.key === "resources_megamenu");
const footerNav = SEED_NAVIGATION.find((item) => item.key === "footer");

const serviceItems = SEED_SERVICES.map((service) => ({
	id: service.slug,
	slug: service.slug,
	title: service.title,
	shortDescription: service.shortDescription,
	iconName: service.iconName,
}));

function renderShell() {
	return render(
		<CalmModeProvider>
			<FloatingNavbar
				siteName={SEED_SITE_SETTINGS.siteName}
				logoAlt={SEED_SITE_SETTINGS.logoAlt}
				headerItems={headerNav?.itemsJson ?? []}
				ctaLabel={headerNav?.ctaLabel}
				ctaHref={headerNav?.ctaHref}
				servicesHeader={servicesNav?.megamenuHeaderJson}
				resourcesHeader={resourcesNav?.megamenuHeaderJson}
				services={serviceItems}
				resourceCards={resourcesNav?.resourceCardsJson ?? []}
				spotlight={{
					slug: "brilliant-minds-family-hub",
					title: "Brilliant Minds Family Hub",
					subtitle: "Warm sensory, creative & social sessions.",
					scheduleLabel: "Thursdays & Fridays, 4:00 PM – 6:00 PM",
					ageGroupLabel: "Ages 6–12",
					venueName: SEED_SITE_SETTINGS.venueName,
				}}
			/>
			<CloudWaveFooter
				siteName={SEED_SITE_SETTINGS.siteName}
				logoAlt={SEED_SITE_SETTINGS.logoAlt}
				venueName={SEED_SITE_SETTINGS.venueName}
				venueAddress={SEED_SITE_SETTINGS.venueAddress}
				contactPhone={SEED_SITE_SETTINGS.contactPhone}
				contactEmail={SEED_SITE_SETTINGS.contactEmail}
				lotteryAttributionText={SEED_SITE_SETTINGS.lotteryAttributionText}
				columns={footerNav?.footerColumnsJson ?? []}
				ctaLabel={headerNav?.ctaLabel}
				ctaHref={headerNav?.ctaHref}
			/>
		</CalmModeProvider>,
	);
}

describe("FloatingNavbar, Megamenus, Mobile Drawer & CloudWaveFooter", () => {
	afterEach(() => {
		cleanup();
		window.localStorage.clear();
	});

	it("opens Services and Resources megamenus and closes on Escape while restoring focus", () => {
		renderShell();

		const servicesTrigger = screen.getByRole("button", { name: "Services" });
		fireEvent.click(servicesTrigger);

		expect(servicesTrigger).toHaveAttribute("aria-expanded", "true");
		const servicesMenu = screen.getByRole("region", { name: "Services menu" });
		expect(servicesMenu).toBeInTheDocument();
		expect(within(servicesMenu).getByText("SEND Support Staff")).toBeInTheDocument();

		fireEvent.keyDown(document, { key: "Escape" });
		expect(servicesTrigger).toHaveAttribute("aria-expanded", "false");
		expect(document.activeElement).toBe(servicesTrigger);

		const resourcesTrigger = screen.getByRole("button", { name: "Resources" });
		fireEvent.click(resourcesTrigger);
		const resourcesMenu = screen.getByRole("region", { name: "Resources menu" });
		expect(resourcesMenu).toBeInTheDocument();
		const resourceHrefs = within(resourcesMenu)
			.getAllByRole("link")
			.map((link) => link.getAttribute("href"));
		expect(resourceHrefs).toContain("/blog");
		expect(resourceHrefs).toContain("/events");
		expect(resourceHrefs).toContain("/programmes");
		expect(resourceHrefs).toContain("/programmes/brilliant-minds-family-hub");
	});

	it("opens MobileFloatingDrawer and expands accordions without Calm Mode or Register CTA clutter", () => {
		renderShell();

		const menuButton = screen.getByRole("button", { name: "Open menu" });
		fireEvent.click(menuButton);

		const drawer = screen.getByRole("dialog", { name: "Mobile navigation menu" });
		expect(drawer).toBeInTheDocument();

		const drawerServicesAccordion = within(drawer).getByRole("button", {
			name: "Services",
			expanded: false,
		});
		fireEvent.click(drawerServicesAccordion);
		expect(drawerServicesAccordion).toHaveAttribute("aria-expanded", "true");

		expect(within(drawer).queryByRole("button", { name: /Calm Mode/i })).not.toBeInTheDocument();
		expect(within(drawer).queryByRole("link", { name: /Register/i })).not.toBeInTheDocument();
	});

	it("renders Safeguarding and Privacy Notice links permanently in CloudWaveFooter", () => {
		renderShell();

		const safeguardingLinks = screen.getAllByRole("link", { name: "Safeguarding" });
		const privacyLinks = screen.getAllByRole("link", { name: "Privacy Notice" });

		expect(safeguardingLinks[0]).toHaveAttribute("href", "/safeguarding");
		expect(privacyLinks[0]).toHaveAttribute("href", "/privacy");
		expect(screen.getByText(SEED_SITE_SETTINGS.lotteryAttributionText)).toBeInTheDocument();
	});
});
