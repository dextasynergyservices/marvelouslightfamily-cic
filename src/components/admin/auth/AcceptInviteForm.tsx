"use client";

import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export interface AcceptInviteFormProps {
	token: string;
	invitedEmail: string;
	role: string;
	recaptchaSiteKey?: string;
}

export function AcceptInviteForm({
	token,
	invitedEmail,
	role,
	recaptchaSiteKey,
}: AcceptInviteFormProps) {
	const router = useRouter();
	const [name, setName] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [errorMsg, setErrorMsg] = useState<string | null>(null);

	async function getToken(): Promise<string | undefined> {
		if (!recaptchaSiteKey || typeof window === "undefined" || !window.grecaptcha) {
			return undefined;
		}
		return new Promise((resolve) => {
			window.grecaptcha?.ready(async () => {
				try {
					resolve(
						await window.grecaptcha?.execute(recaptchaSiteKey, { action: "admin_accept_invite" }),
					);
				} catch {
					resolve(undefined);
				}
			});
		});
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		setSubmitting(true);
		setErrorMsg(null);

		try {
			const recaptchaToken = await getToken();
			const res = await fetch("/api/admin/invitations/accept", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ token, name, password, recaptchaToken }),
			});
			const json = (await res.json()) as { ok?: boolean; error?: string };

			if (!res.ok || !json.ok) {
				const msg = json.error ?? "Unable to activate your invitation.";
				setErrorMsg(msg);
				toast.error(msg);
				return;
			}

			toast.success("Staff account activated! Please sign in.");
			router.push("/admin/login");
		} catch {
			setErrorMsg("Network error while activating account.");
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-4">
			{recaptchaSiteKey ? (
				<Script
					src={`https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptchaSiteKey)}`}
					strategy="lazyOnload"
				/>
			) : null}

			<div className="rounded-[12px] bg-smoke px-4 py-3 text-xs text-ink-muted">
				<p>
					Invited Email: <strong className="text-ink">{invitedEmail}</strong>
				</p>
				<p className="mt-1">
					Assigned Role:{" "}
					<span className="inline-block rounded-full bg-brand-navy px-2.5 py-0.5 text-[11px] font-semibold text-white uppercase">
						{role}
					</span>
				</p>
			</div>

			<div>
				<label htmlFor="invite-name" className="mb-1.5 block text-xs font-medium text-ink">
					Full Name *
				</label>
				<input
					id="invite-name"
					type="text"
					required
					minLength={2}
					value={name}
					onChange={(e) => setName(e.target.value)}
					placeholder="Your full name"
					className="h-11 w-full rounded-[10px] border border-ink/15 bg-smoke/60 px-3.5 text-sm text-ink focus:border-brand-teal focus:bg-white focus:outline-none"
				/>
			</div>

			<div>
				<label htmlFor="invite-password" className="mb-1.5 block text-xs font-medium text-ink">
					Create Password (min 10 characters) *
				</label>
				<div className="relative">
					<input
						id="invite-password"
						type={showPassword ? "text" : "password"}
						required
						minLength={10}
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className="h-11 w-full rounded-[10px] border border-ink/15 bg-smoke/60 pr-10 pl-3.5 text-sm text-ink focus:border-brand-teal focus:bg-white focus:outline-none"
					/>
					<button
						type="button"
						onClick={() => setShowPassword((prev) => !prev)}
						aria-label={showPassword ? "Hide password" : "Show password"}
						className="absolute top-1/2 right-3 -translate-y-1/2 text-ink/50 hover:text-ink"
					>
						{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
					</button>
				</div>
			</div>

			{errorMsg ? (
				<p
					role="alert"
					className="rounded-[10px] bg-brand-magenta/10 px-3 py-2 text-xs text-brand-magenta"
				>
					{errorMsg}
				</p>
			) : null}

			<button
				type="submit"
				disabled={submitting}
				className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-teal px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-teal-dark disabled:opacity-60"
			>
				{submitting ? (
					<>
						<Loader2 className="size-4 animate-spin" aria-hidden="true" />
						<span>Activating Account...</span>
					</>
				) : (
					<>
						<span>Activate Staff Account</span>
						<ArrowRight className="size-4" aria-hidden="true" />
					</>
				)}
			</button>
		</form>
	);
}
