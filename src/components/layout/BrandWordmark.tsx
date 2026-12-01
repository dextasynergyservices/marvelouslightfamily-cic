import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BrandWordmarkProps {
	siteName: string;
	logoUrl?: string | null;
	logoAlt?: string;
	compact?: boolean;
	inverted?: boolean;
	className?: string;
	onNavigate?: () => void;
}

/**
 * Reusable Marvellous Light Family CIC official logo (`logo-color.png` / `logo-white.png`) linking to `/`,
 * adapting seamlessly between the compact floating pill navbar, white footer, and dark headers.
 */
export function BrandWordmark({
	siteName,
	logoUrl,
	logoAlt,
	compact = false,
	inverted = false,
	className,
	onNavigate,
}: BrandWordmarkProps) {
	const resolvedLogo = inverted ? "/images/logo-white.png" : logoUrl || "/images/logo-color.png";

	return (
		<Link
			href="/"
			onClick={onNavigate}
			aria-label={`${siteName} home`}
			className={cn(
				"inline-flex shrink-0 items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal",
				className,
			)}
		>
			<Image
				src={resolvedLogo}
				alt={logoAlt ?? siteName}
				width={compact ? 220 : 250}
				height={compact ? 70 : 80}
				preload
				loading="eager"
				className={cn("w-auto object-contain", compact ? "h-11 sm:h-12" : "h-14 sm:h-16")}
			/>
			<span className="sr-only">{siteName}</span>
		</Link>
	);
}
