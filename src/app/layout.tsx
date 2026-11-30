import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { CalmModeProvider } from "@/components/providers/CalmModeProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const manrope = Manrope({
	variable: "--font-manrope",
	subsets: ["latin"],
	weight: ["300", "400", "500", "600", "700"],
	display: "swap",
});

export const metadata: Metadata = {
	title: {
		default: "Marvellous Light Family CIC | Brilliant Minds Family Hub",
		template: "%s | Marvellous Light Family CIC",
	},
	description:
		"Creating spaces where every child is valued, supported and able to thrive. Inclusive sensory, creative, social and parent support activities in Kingstanding, Birmingham.",
	icons: {
		icon: "/images/logo-color.png",
		shortcut: "/images/logo-color.png",
		apple: "/images/logo-color.png",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	return (
		<html lang="en" className={`${manrope.variable} h-full antialiased`}>
			<body className="flex min-h-full flex-col bg-canvas font-sans text-ink">
				<QueryProvider>
					<CalmModeProvider>
						{children}
						<Toaster position="bottom-right" richColors closeButton />
					</CalmModeProvider>
				</QueryProvider>
			</body>
		</html>
	);
}
