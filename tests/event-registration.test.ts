import { describe, expect, it, vi } from "vitest";
import {
	handleResourceRegistration,
	type TargetResourceDescriptor,
} from "@/lib/registration/register";

function makeTarget(overrides?: Partial<TargetResourceDescriptor>): TargetResourceDescriptor {
	return {
		id: "evt-1",
		slug: "inclusive-sensory-creative-session",
		title: "Inclusive Sensory & Creative Family Session",
		registrationEnabled: true,
		capacity: 25,
		waitlistEnabled: true,
		registrationOpensAt: null,
		registrationClosesAt: null,
		confirmationMessage: "Confirmed! See you soon.",
		venueLabel: "Kingstanding Methodist Church Centre",
		dateOrScheduleLabel: "11 December 2026, 4:00 PM",
		startAt: new Date("2026-12-11T16:00:00Z"),
		endAt: new Date("2026-12-11T18:00:00Z"),
		formFields: [
			{
				fieldKey: "child_age",
				label: "Child's Age",
				fieldType: "number",
				validationJson: { min: 4, max: 16 },
				isRequired: true,
			},
		],
		...overrides,
	};
}

function makeRequest(body: Record<string, unknown>) {
	return new Request("http://localhost:3000/api/public/events/test/register", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Origin: "http://localhost:3000",
			Host: "localhost:3000",
		},
		body: JSON.stringify(body),
	});
}

const VALID_BODY = {
	primaryName: "Sarah Johnson",
	primaryEmail: "sarah@example.org",
	primaryPhone: "07574321897",
	attendeeCount: 2,
	consentGiven: true,
	recaptchaToken: "token-ok",
	answers: { child_age: 8 },
};

describe("Phase 6 Event & Programme Registration Engine", () => {
	it("reserves confirmed spots, decrements capacity, invalidates cache, and dispatches confirmation email", async () => {
		const reserveSpy = vi.fn(async () => ({
			outcome: "confirmed" as const,
			registrationCode: "ML-EVT-123456",
			remainingSpots: 23,
		}));
		const invalidateSpy = vi.fn();
		const dispatchSpy = vi.fn(async () => {});

		const res = await handleResourceRegistration(
			makeRequest(VALID_BODY),
			"event",
			"inclusive-sensory-creative-session",
			{
				checkRateLimitFn: () => ({
					allowed: true,
					limit: 8,
					remaining: 7,
					resetAt: Date.now() + 60_000,
					retryAfterSeconds: 60,
				}),
				verifySameOriginFn: () => ({ ok: true }),
				verifyRecaptchaFn: async () => ({ ok: true }),
				loadTargetFn: async () => makeTarget(),
				reserveSeatFn: reserveSpy,
				invalidateTagsFn: invalidateSpy,
				dispatchEmailsFn: dispatchSpy,
				scheduleBackgroundFn: (task) => {
					void task();
				},
			},
		);

		expect(res.status).toBe(200);
		const json = (await res.json()) as {
			ok: boolean;
			status: string;
			registrationCode: string;
			remainingSpots: number;
		};
		expect(json.ok).toBe(true);
		expect(json.status).toBe("confirmed");
		expect(json.registrationCode).toBe("ML-EVT-123456");
		expect(json.remainingSpots).toBe(23);
		expect(reserveSpy).toHaveBeenCalledTimes(1);
		expect(invalidateSpy).toHaveBeenCalledWith([
			"events",
			"event:inclusive-sensory-creative-session",
		]);
		expect(dispatchSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				kind: "event",
				outcome: "confirmed",
				registrationCode: "ML-EVT-123456",
			}),
		);
	});

	it("places registration on priority waitlist when full and waitlistEnabled=true (Programmes)", async () => {
		const dispatchSpy = vi.fn(async () => {});
		const invalidateSpy = vi.fn();

		const res = await handleResourceRegistration(
			makeRequest(VALID_BODY),
			"programme",
			"brilliant-minds-family-hub",
			{
				checkRateLimitFn: () => ({
					allowed: true,
					limit: 8,
					remaining: 7,
					resetAt: Date.now() + 60_000,
					retryAfterSeconds: 60,
				}),
				verifySameOriginFn: () => ({ ok: true }),
				verifyRecaptchaFn: async () => ({ ok: true }),
				loadTargetFn: async () =>
					makeTarget({
						slug: "brilliant-minds-family-hub",
						title: "Brilliant Minds Family Hub",
						capacity: 30,
						waitlistEnabled: true,
					}),
				reserveSeatFn: async () => ({
					outcome: "waitlisted" as const,
					registrationCode: "ML-PRG-654321",
					remainingSpots: 0,
					waitlistPosition: 2,
				}),
				invalidateTagsFn: invalidateSpy,
				dispatchEmailsFn: dispatchSpy,
				scheduleBackgroundFn: (task) => {
					void task();
				},
			},
		);

		expect(res.status).toBe(200);
		const json = (await res.json()) as {
			status: string;
			waitlistPosition: number;
			registrationCode: string;
		};
		expect(json.status).toBe("waitlisted");
		expect(json.waitlistPosition).toBe(2);
		expect(invalidateSpy).toHaveBeenCalledWith([
			"programmes",
			"programme:brilliant-minds-family-hub",
		]);
		expect(dispatchSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				kind: "programme",
				outcome: "waitlisted",
				waitlistPosition: 2,
			}),
		);
	});

	it("returns 409 Conflict when full and waitlistEnabled=false", async () => {
		const res = await handleResourceRegistration(
			makeRequest(VALID_BODY),
			"event",
			"inclusive-sensory-creative-session",
			{
				checkRateLimitFn: () => ({
					allowed: true,
					limit: 8,
					remaining: 7,
					resetAt: Date.now() + 60_000,
					retryAfterSeconds: 60,
				}),
				verifySameOriginFn: () => ({ ok: true }),
				verifyRecaptchaFn: async () => ({ ok: true }),
				loadTargetFn: async () => makeTarget({ waitlistEnabled: false }),
				reserveSeatFn: async () => ({ outcome: "full" }),
			},
		);

		expect(res.status).toBe(409);
	});

	it("blocks DB writes when rate-limited or reCAPTCHA fails", async () => {
		const reserveSpy = vi.fn();

		const rateLimited = await handleResourceRegistration(
			makeRequest(VALID_BODY),
			"event",
			"inclusive-sensory-creative-session",
			{
				checkRateLimitFn: () => ({
					allowed: false,
					limit: 8,
					remaining: 0,
					resetAt: Date.now() + 60_000,
					retryAfterSeconds: 60,
				}),
				reserveSeatFn: reserveSpy,
			},
		);
		expect(rateLimited.status).toBe(429);
		expect(reserveSpy).not.toHaveBeenCalled();

		const captchaFailed = await handleResourceRegistration(
			makeRequest(VALID_BODY),
			"event",
			"inclusive-sensory-creative-session",
			{
				checkRateLimitFn: () => ({
					allowed: true,
					limit: 8,
					remaining: 7,
					resetAt: Date.now() + 60_000,
					retryAfterSeconds: 60,
				}),
				verifySameOriginFn: () => ({ ok: true }),
				loadTargetFn: async () => makeTarget(),
				verifyRecaptchaFn: async () => ({ ok: false }),
				reserveSeatFn: reserveSpy,
			},
		);
		expect(captchaFailed.status).toBe(403);
		expect(reserveSpy).not.toHaveBeenCalled();
	});
});
