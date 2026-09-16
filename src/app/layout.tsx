import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Psikotest — Psychological Assessment Platform",
  description:
    "Platform asesmen psikologi konfigurabel: CFIT, IST, Army Alpha, C3, EPP, MPPI dengan engine deterministik dan profesional review.",
};

import { ImpersonateBanner } from "@/components/impersonate-banner";
import { NotificationToastProvider } from "@/components/notifications/notification-toast";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#fcfcf9] text-slate-900"><ImpersonateBanner />{children}<NotificationToastProvider /></body>
    </html>
  );
}
