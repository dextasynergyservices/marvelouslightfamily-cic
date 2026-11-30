import {
	boolean,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { programmes, services } from "./content";

export const eventTypeEnum = pgEnum("event_type", [
	"workshop",
	"family_session",
	"community",
	"training",
]);
export const eventStatusEnum = pgEnum("event_status", ["draft", "published", "cancelled"]);
export const formFieldTypeEnum = pgEnum("form_field_type", [
	"text",
	"email",
	"tel",
	"number",
	"textarea",
	"select",
	"radio",
	"checkbox",
	"date",
]);
export const registrationStatusEnum = pgEnum("registration_status", [
	"confirmed",
	"waitlisted",
	"cancelled",
	"attended",
]);
export const enquiryTypeEnum = pgEnum("enquiry_type", [
	"parent_carer",
	"volunteer",
	"school_partner",
	"general",
]);
export const submissionStatusEnum = pgEnum("submission_status", [
	"new",
	"in_review",
	"replied",
	"archived",
]);

export interface FieldValidationRules {
	minLength?: number;
	maxLength?: number;
	min?: number;
	max?: number;
	pattern?: string;
}

export type RegistrationAnswers = Record<string, string | number | boolean | null>;

export const events = pgTable(
	"events",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		title: text("title").notNull(),
		eventType: eventTypeEnum("event_type").default("family_session").notNull(),
		programmeId: uuid("programme_id").references(() => programmes.id, { onDelete: "set null" }),
		serviceId: uuid("service_id").references(() => services.id, { onDelete: "set null" }),
		summary: text("summary").notNull(),
		sanitizedHtml: text("sanitized_html").notNull(),
		sensoryAccessNotes: text("sensory_access_notes"),
		coverImageUrl: text("cover_image_url"),
		coverImageAlt: text("cover_image_alt"),
		startAt: timestamp("start_at", { withTimezone: true }).notNull(),
		endAt: timestamp("end_at", { withTimezone: true }).notNull(),
		venueName: text("venue_name").notNull(),
		venueAddress: text("venue_address").notNull(),
		isFeatured: boolean("is_featured").default(false).notNull(),
		registrationEnabled: boolean("registration_enabled").default(true).notNull(),
		capacity: integer("capacity"),
		waitlistEnabled: boolean("waitlist_enabled").default(true).notNull(),
		registrationOpensAt: timestamp("registration_opens_at", { withTimezone: true }),
		registrationClosesAt: timestamp("registration_closes_at", { withTimezone: true }),
		confirmationMessage: text("confirmation_message"),
		confirmationEmailNote: text("confirmation_email_note"),
		status: eventStatusEnum("status").default("published").notNull(),
		seoTitle: text("seo_title"),
		seoDescription: text("seo_description"),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("events_slug_idx").on(table.slug),
		index("events_start_at_idx").on(table.startAt),
	],
);

export const eventFormFields = pgTable(
	"event_form_fields",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		eventId: uuid("event_id")
			.notNull()
			.references(() => events.id, { onDelete: "cascade" }),
		fieldKey: text("field_key").notNull(),
		label: text("label").notNull(),
		fieldType: formFieldTypeEnum("field_type").default("text").notNull(),
		placeholder: text("placeholder"),
		helperText: text("helper_text"),
		optionsJson: jsonb("options_json").$type<string[] | null>(),
		validationJson: jsonb("validation_json").$type<FieldValidationRules | null>(),
		isRequired: boolean("is_required").default(false).notNull(),
		isCoreContactField: boolean("is_core_contact_field").default(false).notNull(),
		sortOrder: integer("sort_order").default(0).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("event_form_fields_event_key_uidx").on(table.eventId, table.fieldKey),
		index("event_form_fields_order_idx").on(table.eventId, table.sortOrder),
	],
);

export const programmeFormFields = pgTable(
	"programme_form_fields",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		programmeId: uuid("programme_id")
			.notNull()
			.references(() => programmes.id, { onDelete: "cascade" }),
		fieldKey: text("field_key").notNull(),
		label: text("label").notNull(),
		fieldType: formFieldTypeEnum("field_type").default("text").notNull(),
		placeholder: text("placeholder"),
		helperText: text("helper_text"),
		optionsJson: jsonb("options_json").$type<string[] | null>(),
		validationJson: jsonb("validation_json").$type<FieldValidationRules | null>(),
		isRequired: boolean("is_required").default(false).notNull(),
		isCoreContactField: boolean("is_core_contact_field").default(false).notNull(),
		sortOrder: integer("sort_order").default(0).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("programme_form_fields_prog_key_uidx").on(table.programmeId, table.fieldKey),
		index("programme_form_fields_order_idx").on(table.programmeId, table.sortOrder),
	],
);

export const eventRegistrations = pgTable(
	"event_registrations",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		eventId: uuid("event_id")
			.notNull()
			.references(() => events.id, { onDelete: "cascade" }),
		registrationCode: text("registration_code").notNull().unique(),
		primaryName: text("primary_name").notNull(),
		primaryEmail: text("primary_email").notNull(),
		primaryPhone: text("primary_phone"),
		attendeeCount: integer("attendee_count").default(1).notNull(),
		answersJson: jsonb("answers_json").$type<RegistrationAnswers>().notNull().default({}),
		status: registrationStatusEnum("status").default("confirmed").notNull(),
		consentGiven: boolean("consent_given").default(true).notNull(),
		adminNotes: text("admin_notes"),
		submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
		ipHash: text("ip_hash"),
	},
	(table) => [index("event_registrations_event_status_idx").on(table.eventId, table.status)],
);

export const programmeRegistrations = pgTable(
	"programme_registrations",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		programmeId: uuid("programme_id")
			.notNull()
			.references(() => programmes.id, { onDelete: "cascade" }),
		registrationCode: text("registration_code").notNull().unique(),
		primaryName: text("primary_name").notNull(),
		primaryEmail: text("primary_email").notNull(),
		primaryPhone: text("primary_phone"),
		attendeeCount: integer("attendee_count").default(1).notNull(),
		answersJson: jsonb("answers_json").$type<RegistrationAnswers>().notNull().default({}),
		status: registrationStatusEnum("status").default("confirmed").notNull(),
		consentGiven: boolean("consent_given").default(true).notNull(),
		adminNotes: text("admin_notes"),
		submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
		ipHash: text("ip_hash"),
	},
	(table) => [index("programme_registrations_prog_status_idx").on(table.programmeId, table.status)],
);

export const contactSubmissions = pgTable(
	"contact_submissions",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		enquiryType: enquiryTypeEnum("enquiry_type").default("general").notNull(),
		name: text("name").notNull(),
		email: text("email").notNull(),
		phone: text("phone"),
		organisation: text("organisation"),
		message: text("message").notNull(),
		consentGiven: boolean("consent_given").default(true).notNull(),
		status: submissionStatusEnum("status").default("new").notNull(),
		staffNotes: text("staff_notes"),
		submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [index("contact_submissions_status_idx").on(table.status)],
);

export type EventRecord = typeof events.$inferSelect;
export type EventFormField = typeof eventFormFields.$inferSelect;
export type ProgrammeFormField = typeof programmeFormFields.$inferSelect;
export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type ProgrammeRegistration = typeof programmeRegistrations.$inferSelect;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;
