import { describe, expect, it } from "vitest";
import { sanitizeRichHtml, stripHtmlToText } from "@/lib/sanitize";

describe("Rich HTML XSS sanitization", () => {
	it("strips script, iframe, inline handlers, and javascript URIs while preserving safe markup", () => {
		const dirty = [
			"<h2>Welcome Families</h2>",
			"<p>Join our <strong>Brilliant Minds</strong> session &amp; enjoy play.</p>",
			"<ul><li>Sensory Zone</li><li>Arts &amp; Crafts</li></ul>",
			'<script>alert("xss")</script>',
			'<iframe src="https://evil.example/embed"></iframe>',
			'<img src="https://res.cloudinary.com/demo/image/upload/sample.jpg" onerror="alert(1)" alt="Safe pic" />',
			'<a href="javascript:alert(1)">Bad link</a>',
			'<a href="https://marvellouslightfamily.org.uk/services" target="_blank">Our Services</a>',
		].join("");

		const clean = sanitizeRichHtml(dirty);

		expect(clean).toContain("<h2>Welcome Families</h2>");
		expect(clean).toContain("<strong>Brilliant Minds</strong>");
		expect(clean).toContain("<ul><li>Sensory Zone</li><li>Arts &amp; Crafts</li></ul>");
		expect(clean).toContain('href="https://marvellouslightfamily.org.uk/services"');
		expect(clean).toContain('alt="Safe pic"');

		expect(clean).not.toContain("<script");
		expect(clean).not.toContain("<iframe");
		expect(clean).not.toContain("onerror");
		expect(clean).not.toContain("javascript:");
	});

	it("extracts clean plain text for email fallbacks", () => {
		const text = stripHtmlToText(
			"<p>Hello <strong>Families</strong></p><script>evil()</script><p>Line two<br>End</p>",
		);
		expect(text).toBe("Hello Families\nLine two\nEnd");
	});
});
