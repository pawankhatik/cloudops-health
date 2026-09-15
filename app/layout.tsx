import type { Metadata } from "next";

import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://infranoro.com"),
  title: {
    default: "Infranoro",
    template: "%s | Infranoro",
  },
  description:
    "Infranoro is an AWS infrastructure intelligence platform for security, compliance, cost, and reliability.",
  applicationName: "Infranoro",
  keywords: [
    "AWS infrastructure",
    "AWS security",
    "AWS compliance",
    "AWS cost management",
    "AWS reliability",
    "cloud operations",
    "infrastructure intelligence",
  ],
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
