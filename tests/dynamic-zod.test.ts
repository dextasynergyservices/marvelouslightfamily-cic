import { describe, expect, it } from "vitest";
import { buildDynamicRegistrationSchema, type DynamicFormFieldDef } from "@/lib/dynamic-zod";

const ALL_FIELD_TYPES: DynamicFormFieldDef[] = [
	{ fieldKey: "child_name", label: "Child Name", fieldType: "text", isRequired: true },
	{ fieldKey: "parent_alt_email", label: "Alt Email", fieldType: "email", isRequired: false },
	{ fieldKey: "emergency_tel", label: "Emergency Tel", fieldType: "tel", isRequired: true },
	{
		fieldKey: "child_age",
		label: "Child Age",
		fieldType: "number",
		validationJson: { min: 6, max: 12 },
		isRequired: true,
	},
	{
		fieldKey: "sensory_notes",
		label: "Sensory Notes",
		fieldType: "textarea",
		isRequired: false,
	},
	{
		fieldKey: "preferred_day",
		label: "Preferred Day",
		fieldType: "select",
		optionsJson: ["Thursday", "Friday"],
		isRequired: true,
	},
	{
		fieldKey: "contact_pref",
		label: "Contact Preference",
		fieldType: "radio",
		optionsJson: ["Email", "Phone"],
		isRequired: true,
	},
	{
		fieldKey: "photo_consent",
		label: "Photo Consent",
		fieldType: "checkbox",
		isRequired: true,
	},
	{
		fieldKey: "dob",
		label: "Date of Birth",
		fieldType: "date",
		isRequired: false,
	},
];

describe("Phase 6 Dynamic Zod v4 Registration Schema Builder", () => {
	const schema = buildDynamicRegistrationSchema(ALL_FIELD_TYPES);

	const validPayload = {
		primaryName: "Sarah Johnson",
		primaryEmail: "sarah@example.org",
		primaryPhone: "07574 321897",
		attendeeCount: "2",
		consentGiven: true,
		answers: {
			child_name: "Oliver",
			parent_alt_email: "",
			emergency_tel: "07123456789",
			child_age: "9",
			sensory_notes: "Prefers quiet craft station",
			preferred_day: "Thursday",
			contact_pref: "Email",
			photo_consent: true,
			dob: "2017-05-14",
		},
	};

	it("accepts valid payloads across all 9 field types and coerces numbers", () => {
		const parsed = schema.safeParse(validPayload);
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.attendeeCount).toBe(2);
			expect(parsed.data.answers.child_age).toBe(9);
			expect(parsed.data.answers.parent_alt_email).toBeUndefined();
		}
	});

	it("rejects invalid select/radio options outside configured enums", () => {
		const parsed = schema.safeParse({
			...validPayload,
			answers: {
				...validPayload.answers,
				preferred_day: "Sunday",
				contact_pref: "Carrier Pigeon",
			},
		});
		expect(parsed.success).toBe(false);
	});

	it("enforces number min/max constraints and rejects NaN", () => {
		const tooYoung = schema.safeParse({
			...validPayload,
			answers: { ...validPayload.answers, child_age: 4 },
		});
		expect(tooYoung.success).toBe(false);

		const notANumber = schema.safeParse({
			...validPayload,
			answers: { ...validPayload.answers, child_age: "eight" },
		});
		expect(notANumber.success).toBe(false);
	});

	it("enforces required checkbox, email, and ISO date formats", () => {
		const unchecked = schema.safeParse({
			...validPayload,
			answers: { ...validPayload.answers, photo_consent: false },
		});
		expect(unchecked.success).toBe(false);

		const badEmail = schema.safeParse({
			...validPayload,
			answers: { ...validPayload.answers, parent_alt_email: "not-an-email" },
		});
		expect(badEmail.success).toBe(false);

		const badDate = schema.safeParse({
			...validPayload,
			answers: { ...validPayload.answers, dob: "14/05/2017" },
		});
		expect(badDate.success).toBe(false);
	});
});
