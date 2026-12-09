import { ArrowUpRight, Mail } from "lucide-react";
import type { Vacancy } from "@/lib/send-vacancy";
import { VacancyAnchor } from "./VacancyAnchor";

export function VacancySection({ vacancy }: { vacancy?: Vacancy }) {
	const open = vacancy?.status === "open";
	return (
		<VacancyAnchor>
			<div className="mx-auto grid max-w-[1280px] items-center gap-7 lg:grid-cols-[1fr_minmax(0,0.9fr)] lg:gap-16">
				<div className="min-w-0">
					<h2
						id="work-with-us-heading"
						className="mb-5 flex items-center gap-3 text-sm font-semibold tracking-wide text-white"
					>
						<span aria-hidden="true" className="h-px w-9 bg-brand-sky" />
						Work With Us
					</h2>
					{open ? (
						<>
							<h3 className="max-w-[16ch] break-words text-[clamp(2.25rem,4.6vw,4.75rem)] font-light leading-[1.03] tracking-tight">
								{vacancy.title}
							</h3>
							{vacancy.summary && (
								<p className="mt-5 max-w-prose whitespace-pre-line text-white/85">
									{vacancy.summary}
								</p>
							)}
						</>
					) : (
						<p className="text-2xl font-light">There are currently no vacancies.</p>
					)}
				</div>
				{open && (
					<div className="min-w-0 rounded-[20px] bg-white p-6 text-ink sm:p-8">
						<h3 className="flex items-center gap-3 text-xl font-medium">
							<Mail aria-hidden="true" className="size-5 text-brand-navy" />
							Apply by email
						</h3>
						<dl className="my-5 divide-y divide-ink/10 border-y border-ink/10 text-sm">
							<div className="py-3">
								<dt className="text-ink-muted">Send your CV to</dt>
								<dd className="mt-1 break-words font-medium">{vacancy.email}</dd>
							</div>
							<div className="py-3">
								<dt className="text-ink-muted">Subject line</dt>
								<dd className="mt-1 break-words font-medium">{vacancy.subject}</dd>
							</div>
						</dl>
						<a
							className="inline-flex min-h-11 items-center gap-4 rounded-full bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:underline"
							href={`mailto:${vacancy.email}?subject=${encodeURIComponent(vacancy.subject)}`}
						>
							Email your CV
							<ArrowUpRight aria-hidden="true" className="size-4" />
						</a>
					</div>
				)}
			</div>
		</VacancyAnchor>
	);
}
