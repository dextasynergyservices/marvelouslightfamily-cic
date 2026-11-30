import { AboutReveal } from "@/components/about/AboutReveal";
import { AccentHeadline } from "@/components/design-system";

export interface ServiceProcessStepsSectionProps {
	serviceTitle: string;
	isSendStaff?: boolean;
}

/**
 * Roveia-inspired 3-step horizontal onboarding progression showing families,
 * parents, and partner schools how getting started works cleanly.
 */
export function ServiceProcessStepsSection({
	serviceTitle,
	isSendStaff = false,
}: ServiceProcessStepsSectionProps) {
	const steps = isSendStaff
		? [
				{
					step: "01",
					title: "Reach Out & Share Needs",
					description:
						"Parents, schools or nurseries tell us about the young person's strengths, routines, communication style and setting.",
				},
				{
					step: "02",
					title: "Careful Support Matching",
					description:
						"We match a trained, safeguarding-checked non-clinical SEND support worker suited to supervision, play and learning goals.",
				},
				{
					step: "03",
					title: "Consistent Support in Setting",
					description:
						"Regular companionship, social development and community participation across family homes, schools or nurseries.",
				},
			]
		: [
				{
					step: "01",
					title: "Book Without Barriers",
					description:
						"Register online or message our team directly—no formal diagnosis is ever needed to participate in any session.",
				},
				{
					step: "02",
					title: "Warm, Low-Pressure Welcome",
					description:
						"Share sensory or communication preferences beforehand so children feel calm and ready on arrival at Kingstanding.",
				},
				{
					step: "03",
					title: "Build Confidence & Community",
					description: `Through ${serviceTitle}, children make friends at their own pace while parents connect with peers who understand.`,
				},
			];

	return (
		<section className="bg-white px-4 py-14 sm:px-8 sm:py-20 lg:px-14">
			<AboutReveal>
				<div className="mx-auto max-w-[1280px] space-y-10">
					<div data-reveal className="max-w-2xl">
						<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
							Getting Started
						</p>
						<AccentHeadline
							as="h2"
							size="h2"
							text={`How we support your family with ${serviceTitle}`}
							accentPhrase={serviceTitle}
							accentTone="teal"
							className="mt-2 font-light text-ink"
						/>
					</div>

					<div className="grid grid-cols-1 gap-5 md:grid-cols-3">
						{steps.map((item) => (
							<article key={item.step} data-reveal className="rounded-[24px] bg-smoke p-7 sm:p-8">
								<span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-navy shadow-2xs">
									Step {item.step}
								</span>
								<h3 className="mt-5 text-2xl font-light text-brand-navy">{item.title}</h3>
								<p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
									{item.description}
								</p>
							</article>
						))}
					</div>
				</div>
			</AboutReveal>
		</section>
	);
}
