import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionPreferenceProvider } from "@/site/motion-preference";
import { SmoothScroll } from "@/site/smooth-scroll";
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
  title: "Portfolio",
  description: "Projects, experience and services.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <MotionPreferenceProvider>
          <SmoothScroll />
          {children}
        </MotionPreferenceProvider>
      </body>
    </html>
  );
}
