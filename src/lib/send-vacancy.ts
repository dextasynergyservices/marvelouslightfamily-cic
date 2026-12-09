import { z } from "zod";

export const SEND_SERVICE_SLUG = "send-support-staff";
export const WORK_WITH_US_HREF = `/services/${SEND_SERVICE_SLUG}#work-with-us`;
export const DEFAULT_HIRING_LABEL = "We’re hiring a SEND Support Worker";

export const vacancySchema = z.object({
	status: z.enum(["draft", "open", "closed"]),
	title: z.string().trim().min(1).max(160),
	summary: z.string().trim().max(2000),
	email: z.email().max(254),
	subject: z
		.string()
		.trim()
		.min(1)
		.max(200)
		.regex(/^[^\r\n]+$/),
});
export type Vacancy = z.infer<typeof vacancySchema>;

export const INITIAL_VACANCY: Vacancy = {
	status: "open",
	title: "SEND Support Worker",
	summary: "",
	email: "enquiries@marvellouslightfamilycic.org.uk",
	subject: "SEND Support Worker Application",
};
