function parseHexRgb(hex: string): [number, number, number] | null {
	const clean = hex.trim().replace(/^#/, "");
	if (clean.length === 3) {
		const r = Number.parseInt(clean[0] + clean[0], 16);
		const g = Number.parseInt(clean[1] + clean[1], 16);
		const b = Number.parseInt(clean[2] + clean[2], 16);
		return [r, g, b];
	}
	if (clean.length === 6) {
		const r = Number.parseInt(clean.slice(0, 2), 16);
		const g = Number.parseInt(clean.slice(2, 4), 16);
		const b = Number.parseInt(clean.slice(4, 6), 16);
		if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
			return null;
		}
		return [r, g, b];
	}
	return null;
}

function channelLuminance(c: number): number {
	const srgb = c / 255;
	return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/** Calculates the WCAG 2.1 contrast ratio (`1` to `21`) between two hex colors. */
export function getContrastRatio(hexA: string, hexB: string): number {
	const rgbA = parseHexRgb(hexA);
	const rgbB = parseHexRgb(hexB);
	if (!rgbA || !rgbB) {
		return 1;
	}

	const lumA =
		0.2126 * channelLuminance(rgbA[0]) +
		0.7152 * channelLuminance(rgbA[1]) +
		0.0722 * channelLuminance(rgbA[2]);
	const lumB =
		0.2126 * channelLuminance(rgbB[0]) +
		0.7152 * channelLuminance(rgbB[1]) +
		0.0722 * channelLuminance(rgbB[2]);

	const lighter = Math.max(lumA, lumB);
	const darker = Math.min(lumA, lumB);
	return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function getWcagBadge(ratio: number): {
	label: "AAA" | "AA" | "AA Large" | "Low Contrast";
	passing: boolean;
} {
	if (ratio >= 7) {
		return { label: "AAA", passing: true };
	}
	if (ratio >= 4.5) {
		return { label: "AA", passing: true };
	}
	if (ratio >= 3) {
		return { label: "AA Large", passing: false };
	}
	return { label: "Low Contrast", passing: false };
}
