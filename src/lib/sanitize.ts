import DOMPurify from "isomorphic-dompurify";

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

const ALLOWED_ATTR = ["href", "target", "rel", "src", "alt", "width", "height", "class"];

const FORBID_TAGS = ["script", "iframe", "object", "embed", "style", "form", "input", "textarea"];

const ALLOWED_URI_REGEXP = /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$))/i;

/**
 * Sanitizes Admin-authored rich HTML from TipTap or broadcast editors,
 * stripping `<script>`, `<iframe>`, inline event handlers (`on*`), and unsafe URI schemes.
 */
export function sanitizeRichHtml(dirtyHtml: string): string {
	if (!dirtyHtml) {
		return "";
	}

	return DOMPurify.sanitize(dirtyHtml, {
		ALLOWED_TAGS,
		ALLOWED_ATTR,
		FORBID_TAGS,
		ALLOW_DATA_ATTR: false,
		ALLOWED_URI_REGEXP,
	});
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
