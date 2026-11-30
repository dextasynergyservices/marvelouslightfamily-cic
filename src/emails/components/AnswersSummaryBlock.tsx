import { Section, Text } from "react-email";
import { emailStyles } from "./EmailLayout";

export interface SubmittedAnswerItem {
	label: string;
	value: string;
}

export interface AnswersSummaryBlockProps {
	title?: string;
	answers?: SubmittedAnswerItem[];
}

export function AnswersSummaryBlock({
	title = "Your Submitted Details",
	answers,
}: AnswersSummaryBlockProps) {
	if (!answers || answers.length === 0) {
		return null;
	}

	return (
		<Section style={emailStyles.detailsBox}>
			<Text style={emailStyles.detailsTitle}>{title}</Text>
			{answers.map((item) => (
				<Text key={item.label} style={emailStyles.detailRow}>
					<strong>{item.label}:</strong> {item.value}
				</Text>
			))}
		</Section>
	);
}
