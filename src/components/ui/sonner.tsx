"use client";

import {
	CircleCheckIcon,
	InfoIcon,
	Loader2Icon,
	OctagonXIcon,
	TriangleAlertIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
	const { theme = "light" } = useTheme();

	return (
		<Sonner
			theme={(props.theme ?? theme) as ToasterProps["theme"]}
			className="toaster group"
			icons={{
				success: <CircleCheckIcon className="size-4 text-brand-emerald" />,
				info: <InfoIcon className="size-4 text-brand-sky" />,
				warning: <TriangleAlertIcon className="size-4 text-brand-orange" />,
				error: <OctagonXIcon className="size-4 text-brand-magenta" />,
				loading: <Loader2Icon className="size-4 animate-spin text-brand-teal" />,
			}}
			style={
				{
					"--normal-bg": "var(--popover)",
					"--normal-text": "var(--popover-foreground)",
					"--normal-border": "var(--border)",
					"--border-radius": "var(--radius-megamenu-card)",
				} as CSSProperties
			}
			toastOptions={{
				classNames: {
					toast: "cn-toast",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
