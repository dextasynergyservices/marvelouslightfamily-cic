import { relations } from "drizzle-orm";
import { account, session, staffInvitations, user } from "./auth";
import { mediaAssets, pageSections, pages } from "./cms";
import { blogCategories, blogPosts, programmes, services } from "./content";
import {
	eventFormFields,
	eventRegistrations,
	events,
	programmeFormFields,
	programmeRegistrations,
} from "./events";
import { auditLogs, emailBroadcastLogs } from "./security";

export * from "./auth";
export * from "./cms";
export * from "./content";
export * from "./events";
export * from "./security";

export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	sentInvitations: many(staffInvitations),
	uploadedMedia: many(mediaAssets),
	auditLogs: many(auditLogs),
	emailBroadcasts: many(emailBroadcastLogs),
}));

export const pagesRelations = relations(pages, ({ many }) => ({
	sections: many(pageSections),
}));

export const pageSectionsRelations = relations(pageSections, ({ one }) => ({
	page: one(pages, {
		fields: [pageSections.pageId],
		references: [pages.id],
	}),
}));

export const blogCategoriesRelations = relations(blogCategories, ({ many }) => ({
	posts: many(blogPosts),
}));

export const blogPostsRelations = relations(blogPosts, ({ one }) => ({
	category: one(blogCategories, {
		fields: [blogPosts.categoryId],
		references: [blogCategories.id],
	}),
}));

export const programmesRelations = relations(programmes, ({ many }) => ({
	formFields: many(programmeFormFields),
	registrations: many(programmeRegistrations),
	events: many(events),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
	programme: one(programmes, {
		fields: [events.programmeId],
		references: [programmes.id],
	}),
	service: one(services, {
		fields: [events.serviceId],
		references: [services.id],
	}),
	formFields: many(eventFormFields),
	registrations: many(eventRegistrations),
}));

export const eventFormFieldsRelations = relations(eventFormFields, ({ one }) => ({
	event: one(events, {
		fields: [eventFormFields.eventId],
		references: [events.id],
	}),
}));

export const programmeFormFieldsRelations = relations(programmeFormFields, ({ one }) => ({
	programme: one(programmes, {
		fields: [programmeFormFields.programmeId],
		references: [programmes.id],
	}),
}));

export const eventRegistrationsRelations = relations(eventRegistrations, ({ one }) => ({
	event: one(events, {
		fields: [eventRegistrations.eventId],
		references: [events.id],
	}),
}));

export const programmeRegistrationsRelations = relations(programmeRegistrations, ({ one }) => ({
	programme: one(programmes, {
		fields: [programmeRegistrations.programmeId],
		references: [programmes.id],
	}),
}));
