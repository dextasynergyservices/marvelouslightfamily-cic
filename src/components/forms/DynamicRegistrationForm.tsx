"use client";

import { ArrowRight, CalendarPlus, CheckCircle2, Clock, Loader2, Users } from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import type { DynamicFormFieldDef } from "@/lib/dynamic-zod";
import { cn } from "@/lib/utils";

declare global {
	interface Window {
		grecaptcha?: {
			ready: (cb: () => void) => void;
			execute: (siteKey: string, options: { action: string }) => Promise<string>;
		};
	}
}

export interface DynamicRegistrationFormProps {
	kind: "event" | "programme";
	slug: string;
	title: string;
	registrationEnabled: boolean;
	capacity: number | null;
	initialRemainingSpots: number | null;
	waitlistEnabled: boolean;
	formFields: DynamicFormFieldDef[];
	recaptchaSiteKey?: string;
}

const INPUT_CLASS =
	"h-[44px] w-full rounded-[8px] border border-white/25 bg-[#222222] px-3.5 text-sm text-white placeholder:text-white/50 focus:border-brand-sky focus:outline-none";

function buildInitialAnswers(fields: DynamicFormFieldDef[]): Record<string, string | boolean> {
	const map: Record<string, string | boolean> = {};
	for (const field of fields) {
		map[field.fieldKey] = field.fieldType === "checkbox" ? false : "";
	}
	return map;
}

/**
 * Sticky Roveia `#000000` `24px`-rounded dynamic registration sidebar card
 * supporting live seat counting, waitlist states, all 9 admin-defined field types,
 * reCAPTCHA v3, UK GDPR consent, and `.ics` download on Event confirmation.
 */
export function DynamicRegistrationForm({
	kind,
	slug,
	title,
	registrationEnabled,
	capacity,
	initialRemainingSpots,
	waitlistEnabled,
	formFields,
	recaptchaSiteKey,
}: DynamicRegistrationFormProps) {
	const [primaryName, setPrimaryName] = useState("");
	const [primaryEmail, setPrimaryEmail] = useState("");
	const [primaryPhone, setPrimaryPhone] = useState("");
	const [attendeeCount, setAttendeeCount] = useState(1);
	const [answers, setAnswers] = useState<Record<string, string | boolean>>(() =>
		buildInitialAnswers(formFields),
	);
	const [consentGiven, setConsentGiven] = useState(false);
	const [website, setWebsite] = useState("");

	const [remainingSpots, setRemainingSpots] = useState<number | null>(initialRemainingSpots);
	const [submitting, setSubmitting] = useState(false);
	const [errorMsg, setErrorMsg] = useState<string | null>(null);
	const [confirmation, setConfirmation] = useState<{
		status: "confirmed" | "waitlisted";
		registrationCode: string;
		message: string;
	} | null>(null);

	const isFull = remainingSpots !== null && remainingSpots <= 0;
	const actionName = kind === "event" ? "event_register" : "programme_register";
	const endpoint =
		kind === "event"
			? `/api/public/events/${encodeURIComponent(slug)}/register`
			: `/api/public/programmes/${encodeURIComponent(slug)}/register`;

	async function getRecaptchaToken(): Promise<string | undefined> {
		if (!recaptchaSiteKey || typeof window === "undefined" || !window.grecaptcha) {
			return undefined;
		}
		return new Promise((resolve) => {
			window.grecaptcha?.ready(async () => {
				try {
					const token = await window.grecaptcha?.execute(recaptchaSiteKey, {
						action: actionName,
					});
					resolve(token);
				} catch {
					resolve(undefined);
				}
			});
		});
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setSubmitting(true);
		setErrorMsg(null);

		try {
			const recaptchaToken = await getRecaptchaToken();
			const res = await fetch(endpoint, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					primaryName,
					primaryEmail,
					primaryPhone,
					attendeeCount,
					consentGiven,
					website,
					recaptchaToken,
					answers,
				}),
			});

			const payload = (await res.json()) as {
				ok?: boolean;
				status?: "confirmed" | "waitlisted";
				registrationCode?: string;
				remainingSpots?: number | null;
				confirmationMessage?: string;
				error?: string;
			};

			if (!res.ok || !payload.ok || !payload.status || !payload.registrationCode) {
				const msg = payload.error ?? "Please check your registration details and try again.";
				setErrorMsg(msg);
				toast.error(msg);
				return;
			}

			if (typeof payload.remainingSpots === "number" || payload.remainingSpots === null) {
				setRemainingSpots(payload.remainingSpots);
			}

			setConfirmation({
				status: payload.status,
				registrationCode: payload.registrationCode,
				message:
					payload.confirmationMessage ??
					`Your booking for ${title} has been received (Reference: ${payload.registrationCode}).`,
			});
			toast.success(
				payload.status === "confirmed"
					? "Registration confirmed!"
					: "Added to the priority waitlist.",
			);
		} catch {
			const msg = "Network error while saving your registration. Please try again.";
			setErrorMsg(msg);
			toast.error(msg);
		} finally {
			setSubmitting(false);
		}
	}

	if (!registrationEnabled) {
		return (
			<aside className="rounded-[24px] bg-[#000000] p-7 text-white sm:p-8">
				<h2 className="text-2xl font-light text-white">Registration Closed</h2>
				<p className="mt-3 text-sm leading-relaxed text-white/70">
					Online booking is currently closed for {title}. Please get in touch if you would like to
					ask about future sessions.
				</p>
				<Link
					href="/contact"
					className="mt-6 inline-flex items-center gap-2 rounded-[10px] bg-brand-teal px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-teal-light"
				>
					<span>Contact Our Team</span>
					<ArrowRight className="size-4" aria-hidden="true" />
				</Link>
			</aside>
		);
	}

	if (confirmation) {
		return (
			<aside className="rounded-[24px] bg-[#000000] p-7 text-white sm:p-8">
				<span
					className={cn(
						"mb-4 flex size-12 items-center justify-center rounded-full",
						confirmation.status === "confirmed"
							? "bg-brand-teal/20 text-brand-teal-light"
							: "bg-brand-gold/20 text-brand-gold",
					)}
				>
					{confirmation.status === "confirmed" ? (
						<CheckCircle2 className="size-6" aria-hidden="true" />
					) : (
						<Clock className="size-6" aria-hidden="true" />
					)}
				</span>

				<h2 className="text-2xl font-light text-white">
					{confirmation.status === "confirmed"
						? "Your Place Is Confirmed"
						: "You Are on the Priority Waitlist"}
				</h2>

				<p className="mt-3 text-sm leading-relaxed text-white/75">{confirmation.message}</p>

				<div className="mt-5 rounded-[12px] border border-white/15 bg-[#16181e] p-4 text-xs text-white/80">
					<p className="text-white/55">Booking Reference</p>
					<p className="mt-1 font-mono text-base font-semibold text-brand-gold">
						{confirmation.registrationCode}
					</p>
				</div>

				<div className="mt-6 flex flex-wrap gap-3">
					{kind === "event" && confirmation.status === "confirmed" ? (
						<a
							href={`/api/public/events/${encodeURIComponent(slug)}/ics`}
							download={`${slug}.ics`}
							className="inline-flex items-center gap-2 rounded-[10px] bg-brand-teal px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-teal-light"
						>
							<CalendarPlus className="size-4" aria-hidden="true" />
							<span>Add to Calendar (.ics)</span>
						</a>
					) : null}

					<button
						type="button"
						onClick={() => {
							setConfirmation(null);
							setPrimaryName("");
							setPrimaryEmail("");
							setPrimaryPhone("");
							setAttendeeCount(1);
							setConsentGiven(false);
							setAnswers(buildInitialAnswers(formFields));
						}}
						className="rounded-[10px] border border-white/20 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
					>
						Register Another Child
					</button>
				</div>
			</aside>
		);
	}

	return (
		<aside className="rounded-[24px] bg-[#000000] p-7 text-white sm:p-8 lg:sticky lg:top-24">
			{recaptchaSiteKey ? (
				<Script
					src={`https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptchaSiteKey)}`}
					strategy="lazyOnload"
				/>
			) : null}

			<div className="mb-6 space-y-2 border-b border-white/12 pb-5">
				<p className="text-xs font-semibold tracking-widest text-brand-sky uppercase">
					{kind === "event" ? "Reserve Your Place" : "Family Registration"}
				</p>
				<h2 className="text-2xl font-light text-white">
					{isFull && waitlistEnabled ? "Join the Waitlist" : "Register Online"}
				</h2>

				{capacity !== null && remainingSpots !== null ? (
					<div className="flex items-center gap-2 pt-1 text-xs">
						<Users className="size-4 text-brand-gold" aria-hidden="true" />
						<span className="text-white/80">
							{isFull
								? waitlistEnabled
									? "Current spaces are full — priority waitlist is open."
									: "This session has reached full capacity."
								: `${remainingSpots} of ${capacity} places currently available`}
						</span>
					</div>
				) : null}
			</div>

			{isFull && !waitlistEnabled ? (
				<p className="text-sm text-white/75">
					All spaces are filled right now. Please{" "}
					<Link href="/contact" className="text-brand-ice underline">
						contact our team
					</Link>{" "}
					for upcoming dates.
				</p>
			) : (
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="hidden" aria-hidden="true">
						<label htmlFor="reg-website-hp">Website</label>
						<input
							id="reg-website-hp"
							name="website"
							type="text"
							tabIndex={-1}
							autoComplete="off"
							value={website}
							onChange={(e) => setWebsite(e.target.value)}
						/>
					</div>

					<div>
						<label htmlFor="reg-name" className="mb-1.5 block text-xs text-white/75">
							Parent / Carer Full Name *
						</label>
						<input
							id="reg-name"
							type="text"
							required
							minLength={2}
							value={primaryName}
							onChange={(e) => setPrimaryName(e.target.value)}
							placeholder="Your full name"
							className={INPUT_CLASS}
						/>
					</div>

					<div>
						<label htmlFor="reg-email" className="mb-1.5 block text-xs text-white/75">
							Email Address *
						</label>
						<input
							id="reg-email"
							type="email"
							required
							value={primaryEmail}
							onChange={(e) => setPrimaryEmail(e.target.value)}
							placeholder="you@example.org"
							className={INPUT_CLASS}
						/>
					</div>

					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<div>
							<label htmlFor="reg-phone" className="mb-1.5 block text-xs text-white/75">
								Phone Number
							</label>
							<input
								id="reg-phone"
								type="tel"
								value={primaryPhone}
								onChange={(e) => setPrimaryPhone(e.target.value)}
								placeholder="07..."
								className={INPUT_CLASS}
							/>
						</div>

						<div>
							<label htmlFor="reg-count" className="mb-1.5 block text-xs text-white/75">
								Number of Places *
							</label>
							<input
								id="reg-count"
								type="number"
								min={1}
								max={10}
								required
								value={attendeeCount}
								onChange={(e) => setAttendeeCount(Math.max(1, Number(e.target.value) || 1))}
								className={INPUT_CLASS}
							/>
						</div>
					</div>

					{formFields.map((field) => {
						const fieldId = `reg-field-${field.fieldKey}`;
						const value = answers[field.fieldKey];

						if (field.fieldType === "textarea") {
							return (
								<div key={field.fieldKey}>
									<label htmlFor={fieldId} className="mb-1.5 block text-xs text-white/75">
										{field.label} {field.isRequired ? "*" : ""}
									</label>
									<textarea
										id={fieldId}
										required={field.isRequired}
										rows={3}
										value={typeof value === "string" ? value : ""}
										onChange={(e) =>
											setAnswers((prev) => ({ ...prev, [field.fieldKey]: e.target.value }))
										}
										placeholder={field.placeholder ?? undefined}
										className="w-full rounded-[8px] border border-white/25 bg-[#222222] p-3 text-sm text-white placeholder:text-white/50 focus:border-brand-sky focus:outline-none"
									/>
									{field.helperText ? (
										<p className="mt-1 text-[11px] text-white/50">{field.helperText}</p>
									) : null}
								</div>
							);
						}

						if (field.fieldType === "select") {
							const options = field.optionsJson ?? [];
							return (
								<div key={field.fieldKey}>
									<label htmlFor={fieldId} className="mb-1.5 block text-xs text-white/75">
										{field.label} {field.isRequired ? "*" : ""}
									</label>
									<select
										id={fieldId}
										required={field.isRequired}
										value={typeof value === "string" ? value : ""}
										onChange={(e) =>
											setAnswers((prev) => ({ ...prev, [field.fieldKey]: e.target.value }))
										}
										className={INPUT_CLASS}
									>
										<option value="">Select an option...</option>
										{options.map((opt) => (
											<option key={opt} value={opt}>
												{opt}
											</option>
										))}
									</select>
									{field.helperText ? (
										<p className="mt-1 text-[11px] text-white/50">{field.helperText}</p>
									) : null}
								</div>
							);
						}

						if (field.fieldType === "radio") {
							const options = field.optionsJson ?? [];
							return (
								<fieldset key={field.fieldKey} className="space-y-2">
									<legend className="text-xs text-white/75">
										{field.label} {field.isRequired ? "*" : ""}
									</legend>
									<div className="space-y-1.5">
										{options.map((opt) => (
											<label
												key={opt}
												className="flex cursor-pointer items-center gap-2 rounded-[8px] border border-white/15 bg-[#181a20] px-3 py-2 text-xs text-white/85"
											>
												<input
													type="radio"
													name={fieldId}
													value={opt}
													required={field.isRequired}
													checked={value === opt}
													onChange={() =>
														setAnswers((prev) => ({ ...prev, [field.fieldKey]: opt }))
													}
													className="accent-brand-teal"
												/>
												<span>{opt}</span>
											</label>
										))}
									</div>
								</fieldset>
							);
						}

						if (field.fieldType === "checkbox") {
							return (
								<div key={field.fieldKey} className="flex items-start gap-2.5 pt-1">
									<input
										id={fieldId}
										type="checkbox"
										required={field.isRequired}
										checked={Boolean(value)}
										onChange={(e) =>
											setAnswers((prev) => ({ ...prev, [field.fieldKey]: e.target.checked }))
										}
										className="mt-0.5 size-4 rounded border-white/25 bg-[#222222] accent-brand-teal"
									/>
									<label htmlFor={fieldId} className="text-xs leading-relaxed text-white/75">
										{field.label} {field.isRequired ? "*" : ""}
									</label>
								</div>
							);
						}

						return (
							<div key={field.fieldKey}>
								<label htmlFor={fieldId} className="mb-1.5 block text-xs text-white/75">
									{field.label} {field.isRequired ? "*" : ""}
								</label>
								<input
									id={fieldId}
									type={field.fieldType}
									required={field.isRequired}
									min={field.validationJson?.min}
									max={field.validationJson?.max}
									minLength={field.validationJson?.minLength}
									maxLength={field.validationJson?.maxLength}
									value={typeof value === "string" ? value : ""}
									onChange={(e) =>
										setAnswers((prev) => ({ ...prev, [field.fieldKey]: e.target.value }))
									}
									placeholder={field.placeholder ?? undefined}
									className={INPUT_CLASS}
								/>
								{field.helperText ? (
									<p className="mt-1 text-[11px] text-white/50">{field.helperText}</p>
								) : null}
							</div>
						);
					})}

					<div className="flex items-start gap-2.5 pt-2">
						<input
							id="reg-consent"
							type="checkbox"
							required
							checked={consentGiven}
							onChange={(e) => setConsentGiven(e.target.checked)}
							className="mt-1 size-4 rounded border-white/25 bg-[#222222] accent-brand-teal"
						/>
						<label htmlFor="reg-consent" className="text-xs leading-relaxed text-white/60">
							I agree to Marvellous Light Family CIC using these details to manage this booking in
							line with our{" "}
							<Link href="/privacy" className="text-brand-ice underline hover:text-white">
								Privacy Notice
							</Link>
							.
						</label>
					</div>

					{errorMsg ? (
						<p role="alert" className="rounded-[8px] bg-red-500/15 px-3 py-2 text-xs text-red-200">
							{errorMsg}
						</p>
					) : null}

					<button
						type="submit"
						disabled={submitting}
						className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-brand-teal px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-teal-light disabled:opacity-60"
					>
						{submitting ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>Submitting Registration...</span>
							</>
						) : (
							<>
								<span>{isFull && waitlistEnabled ? "Join Waitlist" : "Complete Registration"}</span>
								<ArrowRight className="size-4" aria-hidden="true" />
							</>
						)}
					</button>
				</form>
			)}
		</aside>
	);
}
