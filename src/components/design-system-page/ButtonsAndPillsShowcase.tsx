import { Compass, Heart, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import {
	AccentHeadline,
	CalmModeToggle,
	FramedSection,
	MetricBadge,
	PillButton,
	ServiceTagPill,
} from "@/components/design-system";

/** Interactive showcase of `PillButton` variants/sizes, `ServiceTagPill`, `MetricBadge`, and `CalmModeToggle`. */
export function ButtonsAndPillsShowcase() {
	return (
		<FramedSection surface="white">
			<div className="space-y-8">
				<div>
					<p className="text-xs font-semibold tracking-widest text-brand-teal uppercase">
						03 &bull; Controls, Pills &amp; Badges
					</p>
					<AccentHeadline
						as="h2"
						size="h2"
						text="Interactive pills, tags & calm accessibility"
						accentPhrase="calm accessibility"
						accentTone="teal"
						className="mt-2 text-ink"
					/>
				</div>

				<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					<div className="space-y-4 rounded-[20px] border border-ink/10 bg-smoke/60 p-6">
						<h3 className="text-sm font-semibold text-brand-navy">PillButton Variants</h3>
						<div className="flex flex-wrap items-center gap-3">
							<PillButton href="/services" variant="primary" size="md" showArrow>
								Primary Teal
							</PillButton>
							<PillButton href="/about" variant="navy" size="md" showArrow>
								Royal Navy
							</PillButton>
							<PillButton href="/programmes" variant="gold" size="md">
								Flyer Gold
							</PillButton>
							<PillButton href="/contact" variant="outline" size="md">
								Outline Pill
							</PillButton>
							<PillButton href="/blog" variant="ghost" size="sm">
								Ghost Small
							</PillButton>
						</div>

						<div className="pt-2">
							<p className="mb-2 text-xs font-medium text-ink-muted">
								Sensory Reduced-Motion Control:
							</p>
							<CalmModeToggle />
						</div>
					</div>

					<div className="space-y-4 rounded-[20px] border border-ink/10 bg-smoke/60 p-6">
						<h3 className="text-sm font-semibold text-brand-navy">
							ServiceTagPill &amp; MetricBadge
						</h3>
						<div className="flex flex-wrap gap-2">
							<ServiceTagPill label="Sensory Activities" tone="neutral" icon={Compass} />
							<ServiceTagPill label="Inclusive Play" tone="ice" icon={Users} />
							<ServiceTagPill label="Featured Support" tone="gold" />
							<ServiceTagPill label="Safe Spaces" tone="navy" icon={ShieldCheck} />
							<ServiceTagPill label="Strengths-Based" tone="teal" />
							<ServiceTagPill label="Registration Open" tone="mint" />
						</div>

						<div className="flex flex-wrap gap-3 pt-2">
							<MetricBadge
								value="7 Core Services"
								label="Non-clinical family & SEND support"
								tone="ice"
								icon={HeartHandshake}
							/>
							<MetricBadge
								value="100% Inclusive"
								label="No formal diagnosis required"
								tone="teal"
								icon={Heart}
							/>
						</div>
					</div>
				</div>
			</div>
		</FramedSection>
	);
}
