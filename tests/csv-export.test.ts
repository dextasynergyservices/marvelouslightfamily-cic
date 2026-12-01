import { describe, expect, it } from "vitest";
import { buildCsvString, escapeCsvCell, neutralizeCsvFormula } from "@/lib/admin/csv";

describe("Phase 7 RFC-4180 CSV Export & Formula Neutralization", () => {
	it("neutralizes leading formula trigger characters (=, +, -, @, tab, CR)", () => {
		expect(neutralizeCsvFormula("=CMD()")).toBe("'=CMD()");
		expect(neutralizeCsvFormula("+1234")).toBe("'+1234");
		expect(neutralizeCsvFormula("-2+3")).toBe("'-2+3");
		expect(neutralizeCsvFormula("@SUM(A1)")).toBe("'@SUM(A1)");
		expect(neutralizeCsvFormula("\t=1")).toBe("'\t=1");
		expect(neutralizeCsvFormula("Normal Value")).toBe("Normal Value");
	});

	it("escapes commas, quotes, and newlines according to RFC-4180", () => {
		expect(escapeCsvCell('Sarah "Sally", Kingstanding')).toBe('"Sarah ""Sally"", Kingstanding"');
		expect(escapeCsvCell("Line 1\nLine 2")).toBe('"Line 1\nLine 2"');
		expect(escapeCsvCell(null)).toBe("");
	});

	it("builds complete CRLF CSV rows safely combining escaping and formula protection", () => {
		const csv = buildCsvString(
			["Name", "Email", "Notes"],
			[
				["Oliver, Parent", "oliver@example.org", '=HYPERLINK("https://evil.example")'],
				["Hannah", "hannah@example.org", "Quiet zone preferred"],
			],
		);

		const lines = csv.split("\r\n");
		expect(lines).toHaveLength(3);
		expect(lines[0]).toBe("Name,Email,Notes");
		expect(lines[1]).toBe(
			'"Oliver, Parent",oliver@example.org,"\'\u003dHYPERLINK(""https://evil.example"")"',
		);
		expect(lines[2]).toBe("Hannah,hannah@example.org,Quiet zone preferred");
	});
});
