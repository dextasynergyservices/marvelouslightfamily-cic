const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

/**
 * Neutralizes spreadsheet formula injection (CSV/Excel `=`, `+`, `-`, `@`, tab, CR)
 * by prefixing potentially executable cell values with a leading apostrophe `'`.
 */
export function neutralizeCsvFormula(value: string): string {
	return FORMULA_PREFIX_RE.test(value) ? `'${value}` : value;
}

/** Formats and RFC-4180 escapes a single cell value with formula-injection protection. */
export function escapeCsvCell(value: unknown): string {
	if (value === null || value === undefined) {
		return "";
	}
	const str = neutralizeCsvFormula(String(value));
	if (/[",\r\n]/.test(str)) {
		return `"${str.replace(/"/g, '""')}"`;
	}
	return str;
}

/** Builds an RFC-4180 CSV document with CRLF line endings ready for Excel/Sheets export. */
export function buildCsvString(headers: string[], rows: unknown[][]): string {
	const headerLine = headers.map((header) => escapeCsvCell(header)).join(",");
	const dataLines = rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(","));
	return [headerLine, ...dataLines].join("\r\n");
}

/** Triggers a browser CSV file download with UTF-8 BOM so Excel displays UK punctuation cleanly. */
export function downloadCsvFile(filename: string, csvContent: string): void {
	if (typeof window === "undefined") {
		return;
	}
	const bom = "\uFEFF";
	const blob = new Blob([bom, csvContent], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}
