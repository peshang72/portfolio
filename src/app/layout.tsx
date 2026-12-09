import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionPreferenceProvider } from "@/site/motion-preference";
import { origin } from "@/site/site-origin";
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
  // Absolute URLs in metadata (canonical links, preview images) are built on this.
  metadataBase: new URL(origin),
  title: "Portfolio",
  description: "Projects, experience and services.",
  // A large preview image when a link is shared on X; the image itself is each page's opengraph-image.
  twitter: { card: "summary_large_image" },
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
