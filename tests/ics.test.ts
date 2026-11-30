import { describe, expect, it } from "vitest";
import { generateIcsAttachment, generateIcsCalendarEvent } from "@/lib/email/ics";

describe("RFC 5545 .ics calendar generator", () => {
	it("generates valid VCALENDAR with CRLF endings and escaped Kingstanding venue", () => {
		const ics = generateIcsCalendarEvent({
			uid: "evt-2026-sensory",
			title: "Inclusive Sensory & Creative Session",
			description: "Supportive family play\nWith quiet space",
			location: "Kingstanding Methodist Church Centre, 371 Kings Rd, Birmingham B44 0TF",
			startAt: new Date("2026-04-18T10:30:00.000Z"),
			endAt: new Date("2026-04-18T12:30:00.000Z"),
			organizerEmail: "marvellouslightfamilycic@gmail.com",
			now: new Date("2026-04-01T09:00:00.000Z"),
		});

		expect(ics).toContain("BEGIN:VCALENDAR\r\n");
		expect(ics).toContain("BEGIN:VEVENT\r\n");
		expect(ics).toContain("DTSTART:20260418T103000Z\r\n");
		expect(ics).toContain("DTEND:20260418T123000Z\r\n");
		expect(ics).toContain(
			"LOCATION:Kingstanding Methodist Church Centre\\, 371 Kings Rd\\, Birmingham B44 0TF\r\n",
		);
		expect(ics).toContain("END:VEVENT\r\nEND:VCALENDAR\r\n");
	});

	it("encodes valid base64 attachment", () => {
		const attachment = generateIcsAttachment(
			{
				uid: "evt-1",
				title: "Parent Support Workshop",
				startAt: new Date("2026-05-02T14:00:00.000Z"),
			},
			"workshop",
		);

		expect(attachment.name).toBe("workshop.ics");
		expect(attachment.content).toBeTruthy();
		const decoded = Buffer.from(attachment.content ?? "", "base64").toString("utf-8");
		expect(decoded).toContain("SUMMARY:Parent Support Workshop");
	});
});
