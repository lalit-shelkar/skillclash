import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SkillClash — Free Fire Tournaments for India",
  description:
    "Join 50-player Free Fire custom room pools. Entry ₹10, earn ₹7 per kill. Wallet, fair play, admin-verified results.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-card-border py-6 text-center text-sm text-muted">
          SkillClash · 18+ · Free Fire only · India
        </footer>
      </body>
    </html>
  );
}
