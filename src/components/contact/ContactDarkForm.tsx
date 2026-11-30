"use client";

import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { ENQUIRY_TYPE_LABELS, ENQUIRY_TYPES, type EnquiryType } from "@/lib/validators/contact";

declare global {
	interface Window {
		grecaptcha?: {
			ready: (cb: () => void) => void;
			execute: (siteKey: string, options: { action: string }) => Promise<string>;
		};
	}
}

interface FormState {
	enquiryType: EnquiryType;
	name: string;
	email: string;
	phone: string;
	organisation: string;
	message: string;
	consentGiven: boolean;
	website: string;
}

const INITIAL_STATE: FormState = {
	enquiryType: "parent_carer",
	name: "",
	email: "",
	phone: "",
	organisation: "",
	message: "",
	consentGiven: false,
	website: "",
};

const INPUT_CLASS =
	"h-[46px] w-full rounded-[8px] border border-white/25 bg-[#222222] px-4 text-sm text-white placeholder:text-white/55 focus:border-brand-sky focus:outline-none";

/**
 * Roveia-matched pure `#000000` single-column Contact form card (`#222222` charcoal inputs),
 * executing Google reCAPTCHA v3 when configured and displaying Sonner confirmation feedback.
 */
export function ContactDarkForm({ recaptchaSiteKey }: { recaptchaSiteKey?: string }) {
	const [form, setForm] = useState<FormState>(INITIAL_STATE);
	const [submitting, setSubmitting] = useState(false);
	const [submittedRef, setSubmittedRef] = useState<string | null>(null);
	const [errorMsg, setErrorMsg] = useState<string | null>(null);

	async function getRecaptchaToken(): Promise<string | undefined> {
		if (!recaptchaSiteKey || typeof window === "undefined" || !window.grecaptcha) {
			return undefined;
		}
		return new Promise((resolve) => {
			window.grecaptcha?.ready(async () => {
				try {
					const token = await window.grecaptcha?.execute(recaptchaSiteKey, {
						action: "contact_submit",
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
			const response = await fetch("/api/public/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...form,
					recaptchaToken,
				}),
			});

			const payload = (await response.json()) as {
				ok?: boolean;
				referenceCode?: string;
				error?: string;
			};

			if (!response.ok || !payload.ok) {
				const msg = payload.error ?? "Please check your details and try again.";
				setErrorMsg(msg);
				toast.error(msg);
				return;
			}

			setSubmittedRef(payload.referenceCode ?? "ENQ-RECEIVED");
			setForm(INITIAL_STATE);
			toast.success("Message sent — our team will reply soon.");
		} catch {
			const msg = "Network error while sending your message. Please try again.";
			setErrorMsg(msg);
			toast.error(msg);
		} finally {
			setSubmitting(false);
		}
	}

	if (submittedRef) {
		return (
			<div
				id="contact-form"
				className="flex flex-col justify-center rounded-[20px] bg-[#000000] p-7 text-white sm:rounded-[24px] sm:p-9 lg:p-10"
			>
				<span className="mb-4 flex size-12 items-center justify-center rounded-full bg-brand-teal/20 text-brand-teal-light">
					<CheckCircle2 className="size-6" aria-hidden="true" />
				</span>
				<h2 className="text-2xl font-light text-white">Thank You for Reaching Out</h2>
				<p className="mt-3 text-sm leading-relaxed text-white/75">
					Your enquiry has been safely received (Reference:{" "}
					<span className="font-mono font-semibold text-brand-gold">{submittedRef}</span>). We aim
					to respond within 2 working days.
				</p>
				<button
					type="button"
					onClick={() => setSubmittedRef(null)}
					className="mt-6 w-fit rounded-[10px] bg-white/12 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
				>
					Send Another Message
				</button>
			</div>
		);
	}

	return (
		<div
			id="contact-form"
			className="rounded-[20px] bg-[#000000] p-7 text-white sm:rounded-[24px] sm:p-9 lg:p-10"
		>
			{recaptchaSiteKey ? (
				<Script
					src={`https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptchaSiteKey)}`}
					strategy="lazyOnload"
				/>
			) : null}

			<form onSubmit={handleSubmit} className="space-y-4">
				{/* Hidden anti-spam honeypot */}
				<div className="hidden" aria-hidden="true">
					<label htmlFor="contact-website-hp">Website</label>
					<input
						id="contact-website-hp"
						name="website"
						type="text"
						tabIndex={-1}
						autoComplete="off"
						value={form.website}
						onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
					/>
				</div>

				<div>
					<label htmlFor="contact-name" className="sr-only">
						Full Name
					</label>
					<input
						id="contact-name"
						type="text"
						required
						minLength={2}
						value={form.name}
						onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
						placeholder="Full Name*"
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="contact-email" className="sr-only">
						Email Address
					</label>
					<input
						id="contact-email"
						type="email"
						required
						value={form.email}
						onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
						placeholder="Email Address*"
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="contact-phone" className="sr-only">
						Phone Number
					</label>
					<input
						id="contact-phone"
						type="tel"
						value={form.phone}
						onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
						placeholder="Phone Number (optional)"
						className={INPUT_CLASS}
					/>
				</div>

				<div>
					<label htmlFor="contact-org" className="sr-only">
						School or Organisation
					</label>
					<input
						id="contact-org"
						type="text"
						value={form.organisation}
						onChange={(e) => setForm((prev) => ({ ...prev, organisation: e.target.value }))}
						placeholder="School or Organisation (optional)"
						className={INPUT_CLASS}
					/>
				</div>

				<div className="pt-1">
					<label
						htmlFor="contact-enquiry-type"
						className="mb-1.5 block text-sm font-medium text-white"
					>
						What best describes your enquiry? <span className="text-brand-gold">*</span>
					</label>
					<select
						id="contact-enquiry-type"
						value={form.enquiryType}
						onChange={(e) =>
							setForm((prev) => ({ ...prev, enquiryType: e.target.value as EnquiryType }))
						}
						className={INPUT_CLASS}
					>
						{ENQUIRY_TYPES.map((typeKey) => (
							<option key={typeKey} value={typeKey}>
								{ENQUIRY_TYPE_LABELS[typeKey]}
							</option>
						))}
					</select>
				</div>

				<div>
					<label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-white">
						How can we help? <span className="text-brand-gold">*</span>
					</label>
					<textarea
						id="contact-message"
						required
						minLength={10}
						rows={4}
						value={form.message}
						onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
						placeholder="Tell us about your child, enquiry, school or volunteering interest..."
						className="w-full rounded-[8px] border border-white/25 bg-[#222222] p-3.5 text-sm text-white placeholder:text-white/55 focus:border-brand-sky focus:outline-none"
					/>
				</div>

				<div className="flex items-start gap-2.5 pt-1">
					<input
						id="contact-consent"
						type="checkbox"
						required
						checked={form.consentGiven}
						onChange={(e) => setForm((prev) => ({ ...prev, consentGiven: e.target.checked }))}
						className="mt-1 size-4 rounded border-white/25 bg-[#222222] accent-brand-teal"
					/>
					<label htmlFor="contact-consent" className="text-xs leading-relaxed text-white/60">
						I agree to Marvellous Light Family CIC using these details to respond to my enquiry in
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

				<div className="flex justify-end pt-2">
					<button
						type="submit"
						disabled={submitting}
						className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-brand-teal px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-teal-light disabled:opacity-60 sm:w-auto"
					>
						{submitting ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>Sending Message...</span>
							</>
						) : (
							<>
								<span>Send Message</span>
								<ArrowRight className="size-4" aria-hidden="true" />
							</>
						)}
					</button>
				</div>
			</form>
		</div>
	);
}
