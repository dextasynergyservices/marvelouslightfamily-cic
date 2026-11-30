import { Sun } from "lucide-react";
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
 * Reusable Marvellous Light Family CIC logo + wordmark linking to `/`,
 * adapting seamlessly between the compact floating pill navbar and dark/footer headers.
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
	return (
		<Link
			href="/"
			onClick={onNavigate}
			className={cn(
				"inline-flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky",
				className,
			)}
		>
			{logoUrl ? (
				<Image
					src={logoUrl}
					alt={logoAlt ?? siteName}
					width={compact ? 30 : 36}
					height={compact ? 30 : 36}
					className="rounded-full object-cover"
				/>
			) : (
				<span
					aria-hidden="true"
					className={cn(
						"flex items-center justify-center rounded-full shadow-xs",
						compact ? "size-7" : "size-9",
						inverted ? "bg-brand-gold text-brand-navy" : "bg-brand-navy text-brand-gold",
					)}
				>
					<Sun className={compact ? "size-4" : "size-5"} />
				</span>
			)}

			<span className="flex flex-col text-left leading-none">
				<span
					className={cn(
						"font-semibold tracking-tight",
						compact ? "text-xs sm:text-sm" : "text-sm sm:text-base",
						inverted ? "text-white" : "text-brand-navy",
					)}
				>
					{siteName}
				</span>
				{!compact ? (
					<span
						className={cn("mt-0.5 text-[11px]", inverted ? "text-brand-ice/80" : "text-ink-muted")}
					>
						Brilliant Minds Family Hub
					</span>
				) : null}
			</span>
		</Link>
	);
}
