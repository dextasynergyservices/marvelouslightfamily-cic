import { FaqSplitSection } from "@/components/home/FaqSplitSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";

/** Renders Service FAQs (using Roveia borderless FAQ split) plus the closing invitation band. */
export function ServiceFaqSection({
	serviceTitle,
	faqs,
}: {
	serviceTitle: string;
	faqs: { question: string; answer: string }[];
}) {
	return (
		<>
			{faqs.length > 0 ? (
				<FaqSplitSection
					data={{
						sectionType: "faq_split",
						heading: `Questions about ${serviceTitle}`,
						items: faqs,
					}}
				/>
			) : null}

			<FinalCtaSection
				data={{
					sectionType: "cta_banner",
					headline: `Would you like to talk about ${serviceTitle}?`,
					accentPhrase: serviceTitle,
					subtitle:
						"Our friendly Kingstanding team is happy to answer questions about accessibility, school support or joining weekly sessions.",
					primaryCta: { label: "Get in Touch", href: "/contact" },
				}}
			/>
		</>
	);
}
