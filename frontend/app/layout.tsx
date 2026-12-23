import type { Metadata } from "next";
import { Schibsted_Grotesk, STIX_Two_Text } from "next/font/google";
import "./globals.css";

// latin-ext carries the rupee sign
const sans = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

const contract = STIX_Two_Text({
  subsets: ["latin", "latin-ext"],
  variable: "--font-contract",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ClearClause: know what you’re signing",
  description:
    "Upload a loan, rental or property agreement. ClearClause highlights the clauses that could cost you and explains each one beside the original wording.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${contract.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
