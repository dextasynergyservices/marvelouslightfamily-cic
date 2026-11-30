import { AccentHeadline, PillButton } from "@/components/design-system";

export interface FooterCtaBannerProps {
	ctaLabel?: string | null;
	ctaHref?: string | null;
}

/**
 * Roveia-matched centered upper footer hook sitting cleanly over pure white before
 * melting downward into blurred sky-blue cloud waves.
 */
export function FooterCtaBanner({
	ctaLabel = "Get Started",
	ctaHref = "/programmes/brilliant-minds-family-hub",
}: FooterCtaBannerProps) {
	return (
		<div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center pt-16 pb-20 text-center sm:pt-24 sm:pb-28">
			<AccentHeadline
				as="h2"
				size="display"
				text="Where every child's light shines brighter"
				accentPhrase="every child's"
				accentTone="teal"
				className="text-ink"
			/>
			<p className="mt-5 max-w-md text-sm leading-relaxed text-ink/55 sm:text-base">
				Join a welcoming, strengths-based family hub in Birmingham.
			</p>
			<div className="mt-8">
				<PillButton
					href={ctaHref ?? "/programmes/brilliant-minds-family-hub"}
					variant="primary"
					size="lg"
					showArrow
					cursorLabel="Join ↗"
					className="h-[52px] min-w-[180px]"
				>
					{ctaLabel ?? "Get Started"}
				</PillButton>
			</div>
		</div>
	);
}
