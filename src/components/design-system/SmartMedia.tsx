import Image from "next/image";
import { isVideoMediaUrl } from "@/lib/media-url";
import { BrandVideoPlayer, type BrandVideoPlayerMode } from "./BrandVideoPlayer";

export interface SmartMediaProps {
	src: string;
	alt: string;
	kind?: "image" | "video";
	videoMode?: BrandVideoPlayerMode;
	posterUrl?: string;
	fill?: boolean;
	width?: number;
	height?: number;
	sizes?: string;
	preload?: boolean;
	loading?: "eager" | "lazy";
	className?: string;
	containerClassName?: string;
}

/**
 * Unified image/video renderer that transparently picks either Next.js `<Image>`
 * or `<BrandVideoPlayer>` depending on media URL or explicit kind metadata.
 */
export function SmartMedia({
	src,
	alt,
	kind,
	videoMode = "ambient",
	posterUrl,
	fill = true,
	width,
	height,
	sizes,
	preload,
	loading,
	className,
	containerClassName,
}: SmartMediaProps) {
	if (isVideoMediaUrl(src, kind)) {
		return (
			<BrandVideoPlayer
				src={src}
				alt={alt}
				mode={videoMode}
				posterUrl={posterUrl}
				className={containerClassName}
				videoClassName={className}
			/>
		);
	}

	if (fill) {
		return (
			<Image
				src={src}
				alt={alt}
				fill
				preload={preload}
				loading={loading}
				sizes={sizes}
				className={className}
			/>
		);
	}

	return (
		<Image
			src={src}
			alt={alt}
			width={width ?? 800}
			height={height ?? 600}
			preload={preload}
			loading={loading}
			sizes={sizes}
			className={className}
		/>
	);
}
