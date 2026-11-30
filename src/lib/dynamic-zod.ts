import { z } from "zod";
import type { FieldValidationRules } from "@/db/schema/events";

export type DynamicFieldType =
	| "text"
	| "email"
	| "tel"
	| "number"
	| "textarea"
	| "select"
	| "radio"
	| "checkbox"
	| "date";

export interface DynamicFormFieldDef {
	fieldKey: string;
	label: string;
	fieldType: DynamicFieldType;
	placeholder?: string | null;
	helperText?: string | null;
	optionsJson?: string[] | null;
	validationJson?: FieldValidationRules | null;
	isRequired: boolean;
}

function buildTextLikeSchema(field: DynamicFormFieldDef): z.ZodTypeAny {
	const rules = field.validationJson;
	const minLen = rules?.minLength ?? (field.isRequired ? 1 : 0);
	const maxLen = rules?.maxLength ?? (field.fieldType === "textarea" ? 2000 : 300);

	let strSchema = z.string().trim();
	if (field.isRequired) {
		strSchema = strSchema.min(Math.max(1, minLen), `${field.label} is required`);
	} else if (rules?.minLength) {
		strSchema = strSchema.min(rules.minLength, `${field.label} is too short`);
	}

	strSchema = strSchema.max(maxLen, `${field.label} must be under ${maxLen} characters`);

	if (rules?.pattern) {
		try {
			const regex = new RegExp(rules.pattern);
			strSchema = strSchema.regex(regex, `${field.label} format is invalid`);
		} catch {
			// Ignore malformed admin regex patterns safely
		}
	}

	if (!field.isRequired) {
		return z.preprocess(
			(val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
			strSchema.optional(),
		);
	}

	return strSchema;
}

function buildEmailSchema(field: DynamicFormFieldDef): z.ZodTypeAny {
	const base = z.string().trim().email(`${field.label} must be a valid email address`).max(200);
	if (field.isRequired) {
		return base;
	}
	return z.preprocess(
		(val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
		base.optional(),
	);
}

function buildNumberSchema(field: DynamicFormFieldDef): z.ZodTypeAny {
	const rules = field.validationJson;
	let numSchema = z.number({ error: `${field.label} must be a valid number` });

	if (typeof rules?.min === "number") {
		numSchema = numSchema.min(rules.min, `${field.label} must be at least ${rules.min}`);
	}
	if (typeof rules?.max === "number") {
		numSchema = numSchema.max(rules.max, `${field.label} must be at most ${rules.max}`);
	}

	const coerceNumber = (val: unknown) => {
		if (val === "" || val === null || val === undefined) {
			return undefined;
		}
		if (typeof val === "number") {
			return Number.isNaN(val) ? "INVALID_NUMBER" : val;
		}
		if (typeof val === "string") {
			const parsed = Number(val.trim());
			return Number.isNaN(parsed) ? "INVALID_NUMBER" : parsed;
		}
		return "INVALID_NUMBER";
	};

	if (field.isRequired) {
		return z.preprocess(coerceNumber, numSchema);
	}

	return z.preprocess(coerceNumber, numSchema.optional());
}

function buildChoiceSchema(field: DynamicFormFieldDef): z.ZodTypeAny {
	const options = (field.optionsJson ?? []).map((opt) => opt.trim()).filter(Boolean);
	if (options.length === 0) {
		return buildTextLikeSchema(field);
	}

	const enumSchema = z.enum(options as [string, ...string[]], {
		error: `Please select a valid option for ${field.label}`,
	});

	if (field.isRequired) {
		return enumSchema;
	}

	return z.preprocess(
		(val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
		enumSchema.optional(),
	);
}

function buildCheckboxSchema(field: DynamicFormFieldDef): z.ZodTypeAny {
	const base = z.preprocess(
		(val) => {
			if (typeof val === "boolean") {
				return val;
			}
			if (val === "true" || val === "on" || val === "1") {
				return true;
			}
			if (val === "false" || val === "" || val === "0" || val == null) {
				return false;
			}
			return val;
		},
		z.boolean({ error: `${field.label} must be checked or unchecked` }),
	);

	if (field.isRequired) {
		return base.refine((checked) => checked === true, {
			message: `Please confirm ${field.label}`,
		});
	}

	return base.default(false);
}

function buildDateSchema(field: DynamicFormFieldDef): z.ZodTypeAny {
	const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
	const dateSchema = z
		.string()
		.trim()
		.regex(isoDateRegex, `${field.label} must be a valid YYYY-MM-DD date`)
		.refine((val) => !Number.isNaN(Date.parse(val)), {
			message: `${field.label} is not a valid calendar date`,
		});

	if (field.isRequired) {
		return dateSchema;
	}

	return z.preprocess(
		(val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
		dateSchema.optional(),
	);
}

/**
 * Generates a strict Zod v4 schema for dynamic `answers` matching admin-configured
 * `event_form_fields` or `programme_form_fields`.
 */
export function buildDynamicAnswersSchema(fields: DynamicFormFieldDef[]) {
	const shape: Record<string, z.ZodTypeAny> = {};

	for (const field of fields) {
		switch (field.fieldType) {
			case "email":
				shape[field.fieldKey] = buildEmailSchema(field);
				break;
			case "number":
				shape[field.fieldKey] = buildNumberSchema(field);
				break;
			case "select":
			case "radio":
				shape[field.fieldKey] = buildChoiceSchema(field);
				break;
			case "checkbox":
				shape[field.fieldKey] = buildCheckboxSchema(field);
				break;
			case "date":
				shape[field.fieldKey] = buildDateSchema(field);
				break;
			default:
				shape[field.fieldKey] = buildTextLikeSchema(field);
				break;
		}
	}

	return z.object(shape);
}

/**
 * Shared Zod v4 schema builder combining core registrant details with admin-defined custom fields.
 * Used identically on browser submit and server POST registration routes.
 */
export function buildDynamicRegistrationSchema(fields: DynamicFormFieldDef[]) {
	return z.object({
		primaryName: z
			.string()
			.trim()
			.min(2, "Please enter your full name")
			.max(120, "Name must be 120 characters or fewer"),
		primaryEmail: z
			.string()
			.trim()
			.email("Please enter a valid email address")
			.max(200, "Email address is too long"),
		primaryPhone: z
			.string()
			.trim()
			.max(40, "Phone number is too long")
			.optional()
			.or(z.literal("")),
		attendeeCount: z.coerce
			.number()
			.int("Number of places must be a whole number")
			.min(1, "Please select at least 1 place")
			.max(10, "Maximum 10 places per registration")
			.default(1),
		consentGiven: z.literal(true, {
			error:
				"Please confirm you agree to our Privacy Notice so we can contact you about your booking",
		}),
		website: z.string().max(200).optional(),
		recaptchaToken: z.string().optional(),
		answers: buildDynamicAnswersSchema(fields),
	});
}
