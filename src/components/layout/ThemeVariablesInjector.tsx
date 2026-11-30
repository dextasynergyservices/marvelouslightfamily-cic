import { headers } from "next/headers";
import type { ThemeTokens } from "@/db/schema/cms";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;

function sanitizeHexColor(value: string, fallback: string): string {
	return HEX_COLOR_RE.test(value.trim()) ? value.trim() : fallback;
}

/**
 * Server component injecting Admin-customized Marvellous Light brand colors as CSS custom properties
 * using the per-request CSP `x-nonce`.
 */
export async function ThemeVariablesInjector({ tokens }: { tokens: ThemeTokens }) {
	const headerList = await headers();
	const nonce = headerList.get("x-nonce") ?? undefined;

	const cssText = `:root {
  --ml-brand-navy: ${sanitizeHexColor(tokens.brandNavy, "#77498a")};
  --ml-brand-midnight: ${sanitizeHexColor(tokens.brandMidnight, "#4e2d5c")};
  --ml-brand-teal: ${sanitizeHexColor(tokens.brandTeal, "#13a5b8")};
  --ml-brand-teal-light: ${sanitizeHexColor(tokens.brandTealLight, "#32bed0")};
  --ml-brand-teal-dark: ${sanitizeHexColor(tokens.brandTealDark, "#0e8291")};
  --ml-brand-sky: ${sanitizeHexColor(tokens.brandSky, "#13a5b8")};
  --ml-brand-ice: ${sanitizeHexColor(tokens.brandIce, "#e2f5f8")};
  --ml-brand-ice-soft: ${sanitizeHexColor(tokens.brandIceSoft, "#f4fbfd")};
  --ml-brand-gold: ${sanitizeHexColor(tokens.brandGold, "#ee9f0b")};
}`;

	return (
		<style nonce={nonce} suppressHydrationWarning>
			{cssText}
		</style>
	);
}
