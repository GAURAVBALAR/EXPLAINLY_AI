import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Explainly — AI-Powered PDF Learning",
  description:
    "Turn difficult PDFs into simple human explanations instantly. Upload any textbook, research paper, or manual and understand it with the power of Gemini AI.",
  keywords: [
    "PDF",
    "AI",
    "Explainly",
    "Gemini",
    "study",
    "learning",
    "flashcards",
    "textbook",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
