import { render } from "react-email";
import { afterEach, describe, expect, it } from "vitest";
import AdminInviteEmail from "@/emails/AdminInviteEmail";
import AdminNotificationEmail from "@/emails/AdminNotificationEmail";
import AdminPasswordResetEmail from "@/emails/AdminPasswordResetEmail";
import ContactConfirmationEmail from "@/emails/ContactConfirmationEmail";
import EventRegistrationConfirmedEmail from "@/emails/EventRegistrationConfirmedEmail";
import EventWaitlistedEmail from "@/emails/EventWaitlistedEmail";
import ProgrammeRegistrationConfirmedEmail from "@/emails/ProgrammeRegistrationConfirmedEmail";
import ProgrammeWaitlistedEmail from "@/emails/ProgrammeWaitlistedEmail";
import RegistrantBroadcastEmail from "@/emails/RegistrantBroadcastEmail";
import { buildEmailUrl, getEmailAppUrl } from "@/lib/email/url";

describe("React Email v6 branded templates", () => {
	const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;

	afterEach(() => {
		if (originalAppUrl === undefined) {
			delete process.env.NEXT_PUBLIC_APP_URL;
		} else {
			process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
		}
	});

	it("renders all 9 templates to HTML with Marvellous Light branding and zero errors", async () => {
		const templates = [
			EventRegistrationConfirmedEmail(EventRegistrationConfirmedEmail.PreviewProps),
			EventWaitlistedEmail(EventWaitlistedEmail.PreviewProps),
			ProgrammeRegistrationConfirmedEmail(ProgrammeRegistrationConfirmedEmail.PreviewProps),
			ProgrammeWaitlistedEmail(ProgrammeWaitlistedEmail.PreviewProps),
			ContactConfirmationEmail(ContactConfirmationEmail.PreviewProps),
			AdminNotificationEmail(AdminNotificationEmail.PreviewProps),
			AdminInviteEmail(AdminInviteEmail.PreviewProps),
			AdminPasswordResetEmail(AdminPasswordResetEmail.PreviewProps),
			RegistrantBroadcastEmail(RegistrantBroadcastEmail.PreviewProps),
		];

		const htmlOutputs = await Promise.all(templates.map((element) => render(element)));

		for (const html of htmlOutputs) {
			expect(html).toContain("MARVELLOUS LIGHT FAMILY CIC");
			expect(html).toContain("Kingstanding Methodist Church Centre");
			expect(html).toContain("07574 321897");
			expect(html).not.toContain("<script");
		}
	});

	it("sanitizes unsafe markup inside RegistrantBroadcastEmail bodyHtml", async () => {
		const html = await render(
			RegistrantBroadcastEmail({
				...RegistrantBroadcastEmail.PreviewProps,
				bodyHtml: '<p>Safe update</p><script>alert(1)</script><img src="x" onerror="evil()">',
			}),
		);

		expect(html).toContain("Safe update");
		expect(html).not.toContain("alert(1)");
		expect(html).not.toContain("onerror");
	});

	it("derives email links from NEXT_PUBLIC_APP_URL dynamically", async () => {
		process.env.NEXT_PUBLIC_APP_URL = "https://portal.marvellouslight.example/";

		expect(getEmailAppUrl()).toBe("https://portal.marvellouslight.example");
		expect(buildEmailUrl("/admin/invite/tok-123")).toBe(
			"https://portal.marvellouslight.example/admin/invite/tok-123",
		);

		const html = await render(
			AdminInviteEmail({
				...AdminInviteEmail.PreviewProps,
				inviteUrl: buildEmailUrl("/admin/invite/tok-123"),
			}),
		);

		expect(html).toContain("https://portal.marvellouslight.example/admin/invite/tok-123");
		expect(html).toContain("https://portal.marvellouslight.example/safeguarding");
		expect(html).toContain("https://portal.marvellouslight.example/privacy");
	});
});
