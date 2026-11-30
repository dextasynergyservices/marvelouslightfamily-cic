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
  --ml-brand-navy: ${sanitizeHexColor(tokens.brandNavy, "#002870")};
  --ml-brand-midnight: ${sanitizeHexColor(tokens.brandMidnight, "#001845")};
  --ml-brand-teal: ${sanitizeHexColor(tokens.brandTeal, "#008088")};
  --ml-brand-teal-light: ${sanitizeHexColor(tokens.brandTealLight, "#00a0a8")};
  --ml-brand-teal-dark: ${sanitizeHexColor(tokens.brandTealDark, "#006870")};
  --ml-brand-sky: ${sanitizeHexColor(tokens.brandSky, "#01a0fb")};
  --ml-brand-ice: ${sanitizeHexColor(tokens.brandIce, "#d8f0f8")};
  --ml-brand-ice-soft: ${sanitizeHexColor(tokens.brandIceSoft, "#f4fbff")};
  --ml-brand-gold: ${sanitizeHexColor(tokens.brandGold, "#f8d000")};
}`;

	return (
		<style nonce={nonce} suppressHydrationWarning>
			{cssText}
		</style>
	);
}
