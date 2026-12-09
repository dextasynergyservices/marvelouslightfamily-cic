import { z } from "zod";

import { vacancySchema } from "@/lib/send-vacancy";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELD_KEY_REGEX = /^[a-z][a-z0-9_]{0,63}$/;

export function toSlug(value: string): string {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s-]/g, "")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-|-$/g, "");
}

export function toFieldKey(value: string): string {
	const clean = value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s_]/g, "")
		.replace(/\s+/g, "_")
		.replace(/_+/g, "_")
		.replace(/^_+|_+$/g, "");
	if (!clean) {
		return "custom_field";
	}
	return /^[a-z]/.test(clean) ? clean.slice(0, 64) : `field_${clean}`.slice(0, 64);
}

export const serviceInputSchema = z.object({
	title: z.string().trim().min(2, "Service title is required.").max(120),
	slug: z.string().trim().toLowerCase().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
	eyebrow: z.string().trim().min(1, "Eyebrow is required.").max(80),
	shortDescription: z.string().trim().min(10, "Short description is required.").max(400),
	heroHeadline: z.string().trim().min(5, "Hero headline is required.").max(200),
	accentPhrase: z.string().trim().max(100).optional().nullable(),
	cardImageUrl: z.string().trim().max(500).optional().nullable(),
	cardImageHoverUrl: z.string().trim().max(500).optional().nullable(),
	iconName: z.string().trim().min(1).max(60).default("Heart"),
	activityPillsJson: z.array(z.string().trim().min(1)).default([]),
	detailSectionsJson: z.object({
		vacancy: vacancySchema.optional(),
		eyebrow: z.string().trim().min(1).default("What's Included"),
		heading: z.string().trim().min(1).default("How this service supports your family"),
		items: z
			.array(
				z.object({
					title: z.string().trim().min(1),
					description: z.string().trim().min(1),
					iconName: z.string().optional(),
					badge: z.string().optional(),
				}),
			)
			.default([]),
		outcomesHeading: z.string().trim().min(1).default("Key Family Outcomes"),
		outcomes: z.array(z.string().trim().min(1)).default([]),
	}),
	faqsJson: z
		.array(
			z.object({
				question: z.string().trim().min(1),
				answer: z.string().trim().min(1),
			}),
		)
		.default([]),
	showInMegamenu: z.boolean().default(true),
	sortOrder: z.number().int().min(0).default(0),
	status: z.enum(["draft", "published"]).default("published"),
	seoTitle: z.string().trim().max(160).optional().nullable(),
	seoDescription: z.string().trim().max(320).optional().nullable(),
});

export const blogCategorySchema = z.object({
	name: z.string().trim().min(2, "Category name is required.").max(80),
	slug: z.string().trim().toLowerCase().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
	accentColor: z
		.string()
		.trim()
		.regex(/^#[0-9a-fA-F]{6}$/)
		.default("#13a5b8"),
	sortOrder: z.number().int().min(0).default(0),
});

export const blogPostInputSchema = z.object({
	title: z.string().trim().min(2, "Article title is required.").max(180),
	slug: z.string().trim().toLowerCase().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
	excerpt: z.string().trim().min(10, "Excerpt is required.").max(500),
	sanitizedHtml: z.string().trim().min(1, "Article body is required."),
	coverImageUrl: z.string().trim().max(500).optional().nullable(),
	coverImageAlt: z.string().trim().max(240).optional().nullable(),
	categoryId: z.string().uuid("Please choose a valid category."),
	authorName: z.string().trim().min(2, "Author name is required.").max(100),
	authorRole: z.string().trim().min(2, "Author role is required.").max(100),
	authorAvatarUrl: z.string().trim().max(500).optional().nullable(),
	readingMinutes: z.number().int().min(1).max(60).default(4),
	isFeatured: z.boolean().default(false),
	status: z.enum(["draft", "published"]).default("draft"),
	publishedAt: z.string().datetime({ offset: true }).optional().nullable(),
	seoTitle: z.string().trim().max(160).optional().nullable(),
	seoDescription: z.string().trim().max(320).optional().nullable(),
});

export const programmeInputSchema = z.object({
	title: z.string().trim().min(2, "Programme title is required.").max(160),
	slug: z.string().trim().toLowerCase().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
	eyebrow: z.string().trim().min(1, "Eyebrow is required.").max(80),
	tagline: z.string().trim().min(4, "Tagline is required.").max(220),
	ageRange: z.string().trim().min(1, "Age range is required.").max(80),
	scheduleText: z.string().trim().min(1, "Schedule is required.").max(180),
	venueText: z.string().trim().min(1, "Venue is required.").max(220),
	summary: z.string().trim().min(10, "Summary is required.").max(500),
	sanitizedHtml: z.string().trim().min(1, "Programme description is required."),
	sensoryAccessNotes: z.string().trim().max(2000).optional().nullable(),
	coverImageUrl: z.string().trim().max(500).optional().nullable(),
	coverImageAlt: z.string().trim().max(240).optional().nullable(),
	highlightsJson: z
		.array(z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) }))
		.default([]),
	isFeatured: z.boolean().default(false),
	registrationEnabled: z.boolean().default(true),
	capacity: z.number().int().min(1).max(5000).optional().nullable(),
	waitlistEnabled: z.boolean().default(true),
	registrationOpensAt: z.string().datetime({ offset: true }).optional().nullable(),
	registrationClosesAt: z.string().datetime({ offset: true }).optional().nullable(),
	confirmationMessage: z.string().trim().max(1000).optional().nullable(),
	confirmationEmailNote: z.string().trim().max(1000).optional().nullable(),
	status: z.enum(["draft", "published"]).default("draft"),
	sortOrder: z.number().int().min(0).default(0),
	seoTitle: z.string().trim().max(160).optional().nullable(),
	seoDescription: z.string().trim().max(320).optional().nullable(),
});

export const eventInputSchema = z.object({
	title: z.string().trim().min(2, "Event title is required.").max(160),
	slug: z.string().trim().toLowerCase().regex(SLUG_REGEX, "Slug must be lowercase kebab-case."),
	eventType: z
		.enum(["workshop", "family_session", "community", "training"])
		.default("family_session"),
	programmeId: z.string().uuid().optional().nullable(),
	serviceId: z.string().uuid().optional().nullable(),
	summary: z.string().trim().min(10, "Summary is required.").max(500),
	sanitizedHtml: z.string().trim().min(1, "Event description is required."),
	sensoryAccessNotes: z.string().trim().max(2000).optional().nullable(),
	coverImageUrl: z.string().trim().max(500).optional().nullable(),
	coverImageAlt: z.string().trim().max(240).optional().nullable(),
	startAt: z.string().datetime({ offset: true }),
	endAt: z.string().datetime({ offset: true }),
	venueName: z.string().trim().min(2, "Venue name is required.").max(160),
	venueAddress: z.string().trim().min(2, "Venue address is required.").max(300),
	isFeatured: z.boolean().default(false),
	registrationEnabled: z.boolean().default(true),
	capacity: z.number().int().min(1).max(5000).optional().nullable(),
	waitlistEnabled: z.boolean().default(true),
	registrationOpensAt: z.string().datetime({ offset: true }).optional().nullable(),
	registrationClosesAt: z.string().datetime({ offset: true }).optional().nullable(),
	confirmationMessage: z.string().trim().max(1000).optional().nullable(),
	confirmationEmailNote: z.string().trim().max(1000).optional().nullable(),
	status: z.enum(["draft", "published", "cancelled"]).default("draft"),
	seoTitle: z.string().trim().max(160).optional().nullable(),
	seoDescription: z.string().trim().max(320).optional().nullable(),
});

export const FORM_FIELD_TYPES = [
	"text",
	"email",
	"tel",
	"number",
	"textarea",
	"select",
	"radio",
	"checkbox",
	"date",
] as const;

export const dynamicFormFieldSchema = z
	.object({
		id: z.string().uuid().optional(),
		fieldKey: z
			.string()
			.trim()
			.regex(
				FIELD_KEY_REGEX,
				"Field key must start with a letter and use lowercase letters, numbers, or underscores.",
			),
		label: z.string().trim().min(1, "Field label is required.").max(120),
		fieldType: z.enum(FORM_FIELD_TYPES),
		placeholder: z.string().trim().max(160).optional().nullable(),
		helperText: z.string().trim().max(240).optional().nullable(),
		optionsJson: z.array(z.string().trim().min(1)).optional().nullable(),
		validationJson: z
			.object({
				minLength: z.number().int().min(0).optional(),
				maxLength: z.number().int().min(1).optional(),
				min: z.number().optional(),
				max: z.number().optional(),
				pattern: z.string().optional(),
			})
			.optional()
			.nullable(),
		isRequired: z.boolean().default(false),
		sortOrder: z.number().int().min(0).default(0),
	})
	.superRefine((field, ctx) => {
		if (
			(field.fieldType === "select" || field.fieldType === "radio") &&
			(!field.optionsJson || field.optionsJson.length === 0)
		) {
			ctx.addIssue({
				code: "custom",
				message: `Field "${field.label}" requires at least one choice option.`,
				path: ["optionsJson"],
			});
		}
	});

export const saveFormFieldsSchema = z
	.object({
		fields: z.array(dynamicFormFieldSchema),
	})
	.superRefine((payload, ctx) => {
		const seen = new Set<string>();
		for (const field of payload.fields) {
			if (seen.has(field.fieldKey)) {
				ctx.addIssue({
					code: "custom",
					message: `Duplicate field key "${field.fieldKey}". Every form field must have a unique key.`,
					path: ["fields"],
				});
				return;
			}
			seen.add(field.fieldKey);
		}
	});

export const updateRegistrationSchema = z.object({
	registrationId: z.string().uuid(),
	status: z.enum(["confirmed", "waitlisted", "cancelled", "attended"]),
	adminNotes: z.string().trim().max(1000).optional().nullable(),
});

export const updateSubmissionSchema = z.object({
	status: z.enum(["new", "in_review", "replied", "archived"]),
	staffNotes: z.string().trim().max(2000).optional().nullable(),
});

export const inviteStaffSchema = z.object({
	email: z.string().trim().email("Please enter a valid work email address.").max(200),
	role: z.enum(["admin", "editor"]),
});

export const updateStaffUserSchema = z.object({
	role: z.enum(["admin", "editor"]).optional(),
	isActive: z.boolean().optional(),
	revokeSessions: z.boolean().optional(),
});
