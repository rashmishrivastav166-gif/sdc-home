import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SDC Creative Hub — Graphic Design Portfolio & Resource Hub",
  description:
    "A central workspace to organize, manage, and showcase all Graphic Design internship projects and Canva design links for the SDC department.",
  keywords: [
    "SDC",
    "Graphic Design",
    "Portfolio",
    "Canva",
    "Internship",
    "Resource Hub",
  ],
  authors: [{ name: "SDC Creative Hub" }],
};

export const viewport: Viewport = {
  themeColor: "#243B64",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
