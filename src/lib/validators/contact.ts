import { z } from "zod";

export const ENQUIRY_TYPES = ["parent_carer", "volunteer", "school_partner", "general"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const ENQUIRY_TYPE_LABELS: Record<EnquiryType, string> = {
	parent_carer: "Parent / Carer Support Enquiry",
	volunteer: "Volunteering & Community Help",
	school_partner: "School, Nursery or SEND Support Staff",
	general: "General / Partnership Enquiry",
};

export const contactSubmissionSchema = z.object({
	enquiryType: z.enum(ENQUIRY_TYPES),
	name: z.string().trim().min(2, "Please enter your full name").max(120),
	email: z.string().trim().email("Please enter a valid email address").max(180),
	phone: z
		.string()
		.trim()
		.max(40)
		.optional()
		.transform((val) => (val && val.length > 0 ? val : undefined)),
	organisation: z
		.string()
		.trim()
		.max(140)
		.optional()
		.transform((val) => (val && val.length > 0 ? val : undefined)),
	message: z
		.string()
		.trim()
		.min(10, "Please share a few details (at least 10 characters)")
		.max(4000),
	consentGiven: z.literal(true, {
		error: "Please confirm you agree to our Privacy Notice so we can respond.",
	}),
	website: z.string().max(200).optional(),
	recaptchaToken: z.string().max(4000).optional(),
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;
