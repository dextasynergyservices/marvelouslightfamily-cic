import {
	BookOpen,
	Calendar,
	CalendarDays,
	Compass,
	GraduationCap,
	HandHeart,
	Heart,
	HeartHandshake,
	type LucideIcon,
	Mail,
	MapPin,
	Palette,
	Phone,
	Puzzle,
	ShieldCheck,
	Smile,
	Sparkles,
	Users,
} from "lucide-react";

export type SurfaceTone = "ice" | "navy" | "midnight" | "smoke" | "white" | "teal";

export const SURFACE_STYLES: Record<SurfaceTone, string> = {
	ice: "bg-gradient-to-b from-brand-ice-soft via-brand-ice/70 to-brand-ice text-ink",
	navy: "bg-brand-navy text-white",
	midnight: "bg-brand-midnight text-white",
	smoke: "bg-smoke text-ink",
	white: "bg-white text-ink border border-ink/10",
	teal: "bg-brand-teal text-white",
};

export type HeadingScale = "display" | "h2" | "h3" | "h4";

export const HEADING_SCALE: Record<HeadingScale, string> = {
	display:
		"text-[34px] font-normal leading-[1.08] tracking-[-1.5px] sm:text-[44px] lg:text-[68px] lg:tracking-[-2.2px]",
	h2: "text-[28px] font-normal leading-[1.14] tracking-[-1px] sm:text-[36px] lg:text-[48px] lg:tracking-[-1.5px]",
	h3: "text-[22px] font-medium leading-[1.2] tracking-[-0.5px] sm:text-[26px] lg:text-[32px]",
	h4: "text-[18px] font-semibold leading-[1.3] tracking-[-0.2px] sm:text-[20px]",
};

export type PillVariant = "primary" | "navy" | "gold" | "outline" | "ghost";

export const PILL_VARIANTS: Record<PillVariant, string> = {
	primary:
		"bg-brand-teal text-white hover:bg-brand-teal-dark shadow-xs focus-visible:ring-brand-sky",
	navy: "bg-brand-navy text-white hover:bg-brand-midnight shadow-xs focus-visible:ring-brand-sky",
	gold: "bg-brand-gold text-brand-navy hover:bg-brand-gold/90 font-semibold shadow-xs focus-visible:ring-brand-navy",
	outline:
		"border border-ink/15 bg-white/90 text-ink hover:bg-card-hover hover:border-brand-teal/40 focus-visible:ring-brand-sky",
	ghost: "bg-transparent text-ink hover:bg-smoke focus-visible:ring-brand-sky",
};

export type TagTone = "neutral" | "ice" | "gold" | "navy" | "teal" | "mint";

export const TAG_TONES: Record<TagTone, string> = {
	neutral: "border border-ink/10 bg-card-neutral text-ink",
	ice: "border border-brand-navy/15 bg-white/85 text-brand-navy",
	gold: "border border-brand-gold/50 bg-brand-gold/25 text-brand-navy",
	navy: "border border-brand-navy bg-brand-navy text-white",
	teal: "border border-brand-teal/25 bg-brand-teal/10 text-brand-teal-dark",
	mint: "border border-brand-emerald/25 bg-brand-mint text-brand-emerald",
};

const ICON_MAP: Record<string, LucideIcon> = {
	BookOpen,
	Calendar,
	CalendarDays,
	Compass,
	GraduationCap,
	HandHeart,
	Heart,
	HeartHandshake,
	Mail,
	MapPin,
	Palette,
	Phone,
	Puzzle,
	ShieldCheck,
	Smile,
	Sparkles,
	Users,
};

/** Maps CMS icon names to Lucide icon components, defaulting safely to `Sparkles`. */
export function resolveLucideIcon(name?: string | null): LucideIcon {
	if (!name) {
		return Sparkles;
	}
	return ICON_MAP[name] ?? Sparkles;
}
