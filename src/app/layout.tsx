import type { Metadata } from "next";
import { Nav } from "@/components/ui/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "BracketIQ — March Madness Predictor 2026",
  description:
    "AI-powered March Madness bracket predictions using 5 years of NCAA data, efficiency metrics, and historical seed analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <Nav />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {children}
        </main>
      </body>
    </html>
  );
}
