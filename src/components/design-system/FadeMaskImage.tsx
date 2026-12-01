import { Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SmartMedia } from "./SmartMedia";

export interface FadeMaskImageProps {
	src?: string | null;
	alt: string;
	aspectClassName?: string;
	fadeBottom?: boolean;
	priority?: boolean;
	sizes?: string;
	className?: string;
}

/**
 * Rounded `24px` media container with optional atmospheric bottom fade overlay
 * and a calm branded fallback surface when no image URL has been uploaded yet.
 */
export function FadeMaskImage({
	src,
	alt,
	aspectClassName = "aspect-[16/10]",
	fadeBottom = true,
	priority = false,
	sizes = "(max-width: 768px) 100vw, 50vw",
	className,
}: FadeMaskImageProps) {
	return (
		<div
			className={cn(
				"relative w-full overflow-hidden rounded-[24px] bg-gradient-to-br from-brand-ice-soft via-brand-ice to-brand-teal/15",
				aspectClassName,
				className,
			)}
		>
			{src ? (
				<SmartMedia
					src={src}
					alt={alt}
					videoMode="card"
					fill
					preload={priority}
					loading={priority ? "eager" : undefined}
					sizes={sizes}
					className="object-cover"
				/>
			) : (
				<div className="flex size-full flex-col items-center justify-center gap-2 px-6 text-center text-brand-navy/60">
					<ImageIcon className="size-8 text-brand-teal" aria-hidden="true" />
					<span className="text-xs font-medium">{alt}</span>
				</div>
			)}

			{fadeBottom ? (
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
				/>
			) : null}
		</div>
	);
}
