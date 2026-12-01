/**
 * Utilities for classifying remote/local media URLs and deriving browser-safe
 * Cloudinary delivery variants (H.264 MP4, VP9 WebM, and JPG poster frame).
 */

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(?:$|[?#])/i;
const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|avif|svg)(?:$|[?#])/i;
const CLOUDINARY_VIDEO_UPLOAD_RE =
	/^(https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)$/i;

export interface PlayableVideoSource {
	src: string;
	type?: string;
}

export interface PlayableVideoAsset {
	sources: PlayableVideoSource[];
	posterUrl?: string;
}

/**
 * Returns true if the string is a renderable absolute HTTPS/HTTP URL or root-relative path.
 */
export function isRenderableMediaUrl(url: string | null | undefined): url is string {
	if (!url) return false;
	const trimmed = url.trim();
	return trimmed.startsWith("https://") || trimmed.startsWith("http://") || trimmed.startsWith("/");
}

/**
 * Infers whether a media URL points to a video asset, optionally guided by an explicit kind hint.
 */
export function isVideoMediaUrl(
	url: string | null | undefined,
	explicitKind?: "image" | "video" | string | null,
): boolean {
	if (!url) return explicitKind === "video";
	const trimmed = url.trim();
	if (/\/video\/upload\//i.test(trimmed) || VIDEO_EXT_RE.test(trimmed)) {
		return true;
	}
	if (/\/image\/upload\//i.test(trimmed) || IMAGE_EXT_RE.test(trimmed)) {
		return false;
	}
	return explicitKind === "video";
}

function splitUrlSuffix(url: string): { base: string; suffix: string } {
	const match = /^([^?#]+)([?#].*)?$/.exec(url);
	return {
		base: match?.[1] ?? url,
		suffix: match?.[2] ?? "",
	};
}

function replaceExtension(path: string, newExt: string): string {
	if (/\.[a-z0-9]{2,5}$/i.test(path)) {
		return path.replace(/\.[a-z0-9]{2,5}$/i, `.${newExt}`);
	}
	return `${path}.${newExt}`;
}

/**
 * Strips known inline Cloudinary video delivery transforms (e.g. `f_auto`, `q_auto`, `vc_...`)
 * from the leading path segment if present, preserving `v1234/...` version & public ID.
 */
function stripCloudinaryDeliveryTransforms(tail: string): string {
	const segments = tail.split("/");
	const versionIdx = segments.findIndex((seg) => /^v\d+$/.test(seg));
	if (versionIdx > 0) {
		return segments.slice(versionIdx).join("/");
	}
	if (segments.length > 1 && /(?:^|,)(f_|q_|vc_|ac_|so_|w_|h_|c_)/.test(segments[0] ?? "")) {
		return segments.slice(1).join("/");
	}
	return tail;
}

/**
 * Resolves cross-browser playback sources and a poster image for a video URL.
 * Cloudinary `.mov` / HEVC `.mp4` uploads are transcoded to universal H.264 MP4 and VP9 WebM
 * with an automatic first-frame JPG poster (`so_0,f_jpg,q_auto`).
 */
export function resolvePlayableVideoAsset(url: string): PlayableVideoAsset {
	const trimmed = url.trim();
	if (!trimmed) {
		return { sources: [] };
	}

	const { base, suffix } = splitUrlSuffix(trimmed);
	const cloudinaryMatch = CLOUDINARY_VIDEO_UPLOAD_RE.exec(base);

	if (cloudinaryMatch) {
		const prefix = cloudinaryMatch[1];
		const rawTail = stripCloudinaryDeliveryTransforms(cloudinaryMatch[2]);
		const mp4Url = `${prefix}f_mp4,vc_h264,q_auto/${replaceExtension(rawTail, "mp4")}${suffix}`;
		const webmUrl = `${prefix}f_webm,vc_vp9,q_auto/${replaceExtension(rawTail, "webm")}${suffix}`;
		const posterUrl = `${prefix}so_0,f_jpg,q_auto/${replaceExtension(rawTail, "jpg")}${suffix}`;

		const sources: PlayableVideoSource[] = [
			{ src: mp4Url, type: "video/mp4" },
			{ src: webmUrl, type: "video/webm" },
		];
		if (trimmed !== mp4Url && trimmed !== webmUrl) {
			sources.push({ src: trimmed });
		}
		return { sources, posterUrl };
	}

	const lower = base.toLowerCase();
	const inferredType = lower.endsWith(".webm")
		? "video/webm"
		: lower.endsWith(".ogv")
			? "video/ogg"
			: lower.endsWith(".mp4") || lower.endsWith(".m4v")
				? "video/mp4"
				: undefined;

	return {
		sources: [{ src: trimmed, type: inferredType }],
	};
}
