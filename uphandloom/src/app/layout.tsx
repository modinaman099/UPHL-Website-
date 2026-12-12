import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";

// Headings: Playfair (regular + italic for the <em> accents). Body: Inter (variable, all weights).
const playfair = Playfair_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "UP Handloom | We engineer experiences", template: "%s | UP Handloom" },
  description:
    "An AI-native interior design and build firm, bringing together design, technology and precision execution to create exceptional spaces.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        <Navigation />
        {children}
        <Footer />
      </body>
    </html>
  );
}
