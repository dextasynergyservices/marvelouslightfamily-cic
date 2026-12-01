import { cacheLife } from "next/cache";
import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
	"p",
	"br",
	"strong",
	"b",
	"em",
	"i",
	"u",
	"s",
	"h1",
	"h2",
	"h3",
	"h4",
	"ul",
	"ol",
	"li",
	"blockquote",
	"a",
	"img",
	"hr",
	"span",
	"div",
	"table",
	"thead",
	"tbody",
	"tr",
	"th",
	"td",
];

const NON_TEXT_TAGS = [
	"script",
	"style",
	"textarea",
	"option",
	"noscript",
	"iframe",
	"object",
	"embed",
];

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
	allowedTags: ALLOWED_TAGS,
	allowedAttributes: {
		"*": ["class"],
		a: ["href", "target", "rel", "class"],
		img: ["src", "alt", "width", "height", "class"],
	},
	allowedSchemes: ["http", "https", "mailto", "tel"],
	allowedSchemesByTag: {
		img: ["http", "https"],
	},
	allowProtocolRelative: false,
	disallowedTagsMode: "discard",
	nonTextTags: NON_TEXT_TAGS,
};

/**
 * Sanitizes Admin-authored rich HTML from TipTap or broadcast editors,
 * stripping `<script>`, `<iframe>`, inline event handlers (`on*`), and unsafe URI schemes.
 * Uses pure-JS `sanitize-html` so Vercel serverless routes never depend on `jsdom`.
 */
export function sanitizeRichHtml(dirtyHtml: string): string {
	if (!dirtyHtml) {
		return "";
	}

	return sanitizeHtml(dirtyHtml, SANITIZE_OPTIONS);
}

/**
 * Cached async wrapper for Server Components under Next.js 16 `cacheComponents: true`.
 */
export async function sanitizeRichHtmlCached(dirtyHtml: string): Promise<string> {
	"use cache";
	cacheLife("max");
	return sanitizeRichHtml(dirtyHtml);
}

/** Converts rich HTML into clean plain text suitable for transactional email fallbacks. */
export function stripHtmlToText(html: string): string {
	const sanitized = sanitizeRichHtml(html);
	return sanitized
		.replace(/<\s*br\s*\/?>/gi, "\n")
		.replace(/<\/(p|div|h1|h2|h3|h4|li|tr|blockquote)>/gi, "\n")
		.replace(/<[^>]+>/g, "")
		.replace(/&nbsp;/gi, " ")
		.replace(/&amp;/gi, "&")
		.replace(/&lt;/gi, "<")
		.replace(/&gt;/gi, ">")
		.replace(/&quot;/gi, '"')
		.replace(/&#39;/gi, "'")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}
