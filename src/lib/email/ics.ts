import type { EmailAttachment } from "./provider";

export interface IcsCalendarInput {
	uid: string;
	title: string;
	description?: string;
	location?: string;
	startAt: Date;
	endAt?: Date | null;
	organizerName?: string;
	organizerEmail?: string;
	url?: string;
	now?: Date;
}

function padTwo(value: number): string {
	return String(value).padStart(2, "0");
}

/** Formats a JavaScript Date as an RFC 5545 UTC timestamp (`YYYYMMDDTHHMMSSZ`). */
export function formatIcsUtcDate(date: Date): string {
	return (
		`${date.getUTCFullYear()}` +
		`${padTwo(date.getUTCMonth() + 1)}` +
		`${padTwo(date.getUTCDate())}` +
		`T${padTwo(date.getUTCHours())}` +
		`${padTwo(date.getUTCMinutes())}` +
		`${padTwo(date.getUTCSeconds())}Z`
	);
}

/** Escapes special characters in RFC 5545 text fields. */
export function escapeIcsText(value: string): string {
	return value
		.replace(/\\/g, "\\\\")
		.replace(/\r\n|\r|\n/g, "\\n")
		.replace(/;/g, "\\;")
		.replace(/,/g, "\\,");
}

/**
 * Generates an RFC 5545 compliant `.ics` calendar invite string with CRLF line endings
 * for community events and workshops.
 */
export function generateIcsCalendarEvent(input: IcsCalendarInput): string {
	const dtStamp = formatIcsUtcDate(input.now ?? new Date());
	const dtStart = formatIcsUtcDate(input.startAt);
	const resolvedEnd =
		input.endAt && input.endAt.getTime() > input.startAt.getTime()
			? input.endAt
			: new Date(input.startAt.getTime() + 2 * 60 * 60 * 1000);
	const dtEnd = formatIcsUtcDate(resolvedEnd);

	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Marvellous Light Family CIC//Website Calendar//EN",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
		"BEGIN:VEVENT",
		`UID:${escapeIcsText(input.uid)}@marvellouslightfamily.org.uk`,
		`DTSTAMP:${dtStamp}`,
		`DTSTART:${dtStart}`,
		`DTEND:${dtEnd}`,
		`SUMMARY:${escapeIcsText(input.title)}`,
	];

	if (input.description && input.description.trim().length > 0) {
		lines.push(`DESCRIPTION:${escapeIcsText(input.description.trim())}`);
	}

	if (input.location && input.location.trim().length > 0) {
		lines.push(`LOCATION:${escapeIcsText(input.location.trim())}`);
	}

	if (input.url && input.url.trim().length > 0) {
		lines.push(`URL:${input.url.trim()}`);
	}

	if (input.organizerEmail && input.organizerEmail.trim().length > 0) {
		const orgName = escapeIcsText(input.organizerName ?? "Marvellous Light Family CIC");
		lines.push(`ORGANIZER;CN=${orgName}:mailto:${input.organizerEmail.trim()}`);
	}

	lines.push("STATUS:CONFIRMED", "END:VEVENT", "END:VCALENDAR", "");

	return lines.join("\r\n");
}

/** Generates a base64-encoded `.ics` attachment ready for Brevo transactional emails. */
export function generateIcsAttachment(
	input: IcsCalendarInput,
	filename = "event-invite.ics",
): EmailAttachment {
	const icsContent = generateIcsCalendarEvent(input);
	return {
		name: filename.endsWith(".ics") ? filename : `${filename}.ics`,
		content: Buffer.from(icsContent, "utf-8").toString("base64"),
		contentType: "text/calendar; charset=utf-8; method=PUBLISH",
	};
}
