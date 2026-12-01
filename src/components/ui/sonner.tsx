"use client";

import "sonner/dist/styles.css";
import {
	CircleCheckIcon,
	InfoIcon,
	Loader2Icon,
	OctagonXIcon,
	TriangleAlertIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
	return (
		<Sonner
			theme={props.theme ?? "light"}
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
					zIndex: 99999,
					"--normal-bg": "#ffffff",
					"--normal-text": "#000000",
					"--normal-border": "rgba(0, 0, 0, 0.12)",
					"--border-radius": "16px",
				} as CSSProperties
			}
			toastOptions={{
				duration: 4500,
				classNames: {
					toast: "cn-toast shadow-lg border font-sans text-sm",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
