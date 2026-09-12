import type { Metadata } from "next";
import { Newsreader, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/auth/Providers";
import { cookies } from "next/headers";
import {
  REVIEW_ACCESS_COOKIE,
  resolveEffectivePlan,
  reviewAccessEnabled,
} from "@/lib/review-access";

/**
 * Three type roles, and a rule that governs them: the serif asks, the sans
 * answers, the mono counts. Display is reserved for prompts and statements;
 * every control is set in the sans; every figure is tabular mono.
 */
const display = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const sans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Alpha · Finance technicals",
  description:
    "Structured practice for investment banking technicals. Accounting, Valuation, DCF, M&A and LBO, levels, questions, and a model that keeps score of what you actually know.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const hasReviewAccess =
    cookieStore.get(REVIEW_ACCESS_COOKIE)?.value === "1" &&
    reviewAccessEnabled(process.env.NODE_ENV, process.env.ENABLE_REVIEW_ACCESS);
  const reviewPlan = resolveEffectivePlan(
    "free",
    hasReviewAccess,
    true,
  );

  return (
    <html lang="en">
      <body
        className={`${display.variable} ${sans.variable} ${mono.variable} antialiased`}
      >
        <Providers
          reviewPlan={reviewPlan === "pro" ? "pro" : null}
          reviewAccess={hasReviewAccess}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
