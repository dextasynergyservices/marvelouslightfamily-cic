import { integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const broadcastTargetEnum = pgEnum("broadcast_target", ["event", "programme"]);

export interface BroadcastAttachmentMeta {
	name: string;
	url: string;
	mimeType: string;
	bytes: number;
}

export const auditLogs = pgTable("audit_logs", {
	id: uuid("id").defaultRandom().primaryKey(),
	actorUserId: text("actor_user_id").references(() => user.id, { onDelete: "set null" }),
	actorEmail: text("actor_email").notNull(),
	action: text("action").notNull(),
	entityType: text("entity_type").notNull(),
	entityId: text("entity_id"),
	metadataJson: jsonb("metadata_json").$type<Record<string, unknown> | null>(),
	ipAddress: text("ip_address"),
	createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const loginAttempts = pgTable("login_attempts", {
	key: text("key").primaryKey(),
	attemptCount: integer("attempt_count").default(0).notNull(),
	lockedUntil: timestamp("locked_until", { withTimezone: true }),
	lastAttemptAt: timestamp("last_attempt_at", { withTimezone: true }).defaultNow().notNull(),
});

export const emailBroadcastLogs = pgTable("email_broadcast_logs", {
	id: uuid("id").defaultRandom().primaryKey(),
	targetType: broadcastTargetEnum("target_type").notNull(),
	targetId: uuid("target_id").notNull(),
	sentByUserId: text("sent_by_user_id").references(() => user.id, { onDelete: "set null" }),
	subject: text("subject").notNull(),
	bodyHtml: text("body_html").notNull(),
	recipientCount: integer("recipient_count").notNull(),
	recipientIdsJson: jsonb("recipient_ids_json").$type<string[]>().notNull(),
	attachmentsJson: jsonb("attachments_json")
		.$type<BroadcastAttachmentMeta[]>()
		.notNull()
		.default([]),
	providerMessageIdsJson: jsonb("provider_message_ids_json")
		.$type<string[]>()
		.notNull()
		.default([]),
	sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type LoginAttempt = typeof loginAttempts.$inferSelect;
export type EmailBroadcastLog = typeof emailBroadcastLogs.$inferSelect;
