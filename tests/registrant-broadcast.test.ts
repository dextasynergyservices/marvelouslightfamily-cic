import { beforeEach, describe, expect, it, vi } from "vitest";
import { broadcastPayloadSchema, dispatchRegistrantBroadcast } from "@/lib/admin/broadcast";

const { dbInsertValues, auditLogsRecorded } = vi.hoisted(() => ({
	dbInsertValues: [] as Array<Record<string, unknown>>,
	auditLogsRecorded: [] as Array<Record<string, unknown>>,
}));

vi.mock("@/db", () => ({
	db: {
		insert: () => ({
			values: async (val: Record<string, unknown>) => {
				dbInsertValues.push(val);
				return [];
			},
		}),
	},
}));

vi.mock("@/lib/security/auth-guard", () => ({
	logAuditEvent: async (event: Record<string, unknown>) => {
		auditLogsRecorded.push(event);
	},
}));

describe("Phase 9 Bulk Registrant Email Broadcast & Attachments", () => {
	beforeEach(() => {
		dbInsertValues.length = 0;
		auditLogsRecorded.length = 0;
	});

	it("rejects disallowed executable attachment MIME types with Zod error", () => {
		const parsed = broadcastPayloadSchema.safeParse({
			recipientIds: ["11111111-1111-4111-8111-111111111111"],
			subject: "Session Update",
			bodyHtml: "<p>Hello families!</p>",
			attachments: [
				{
					name: "malware.exe",
					url: "https://res.cloudinary.com/demo/raw/upload/malware.exe",
					mimeType: "application/x-msdownload",
					bytes: 2048,
				},
			],
		});

		expect(parsed.success).toBe(false);
	});

	it("dispatches individualized emails per recipient with PDF/PNG attachments and logs broadcast + audit records", async () => {
		const sendCalls: Array<{
			to: Array<{ email: string; name?: string }>;
			bodyHtml: string;
			attachmentCount: number;
		}> = [];

		const result = await dispatchRegistrantBroadcast({
			targetType: "programme",
			targetId: "prog-1",
			contextLabel: "Brilliant Minds Family Hub",
			recipients: [
				{
					id: "r1",
					primaryName: "Sarah Patel",
					primaryEmail: "sarah@example.org",
					registrationCode: "ML-PRG-101",
				},
				{
					id: "r2",
					primaryName: "David Okafor",
					primaryEmail: "david@example.org",
					registrationCode: "ML-PRG-102",
				},
			],
			subject: "Visual Guide for Thursday",
			bodyHtml: "<p>Hi {{name}}, your booking code is {{registration_code}}.</p>",
			attachments: [
				{
					name: "welcome-guide.pdf",
					url: "https://res.cloudinary.com/demo/raw/upload/welcome-guide.pdf",
					mimeType: "application/pdf",
					bytes: 120_000,
				},
				{
					name: "venue-map.png",
					url: "https://res.cloudinary.com/demo/image/upload/venue-map.png",
					mimeType: "image/png",
					bytes: 85_000,
				},
			],
			actorUserId: "admin-1",
			actorEmail: "admin@marvellouslightfamily.org",
			ipAddress: "127.0.0.1",
			rateLimitFn: () => ({
				allowed: true,
				limit: 10,
				remaining: 9,
				resetAt: Date.now() + 3_600_000,
				retryAfterSeconds: 3600,
			}),
			sendEmailFn: async (recipients, props, attachments) => {
				sendCalls.push({
					to: recipients,
					bodyHtml: props.bodyHtml,
					attachmentCount: attachments?.length ?? 0,
				});
				return {
					provider: "brevo",
					messageId: `msg-${sendCalls.length}`,
					messageIds: [`msg-${sendCalls.length}`],
				};
			},
		});

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.sentCount).toBe(2);
		}
		expect(sendCalls).toHaveLength(2);
		expect(sendCalls[0].to).toEqual([{ email: "sarah@example.org", name: "Sarah Patel" }]);
		expect(sendCalls[0].bodyHtml).toContain("Sarah Patel");
		expect(sendCalls[0].bodyHtml).toContain("ML-PRG-101");
		expect(sendCalls[0].attachmentCount).toBe(2);
		expect(sendCalls[1].to).toEqual([{ email: "david@example.org", name: "David Okafor" }]);
		expect(sendCalls[1].bodyHtml).toContain("ML-PRG-102");

		expect(dbInsertValues).toHaveLength(1);
		expect(dbInsertValues[0].recipientCount).toBe(2);
		expect(auditLogsRecorded).toHaveLength(1);
		expect(auditLogsRecorded[0].action).toBe("programme.email_broadcast");
	});
});
