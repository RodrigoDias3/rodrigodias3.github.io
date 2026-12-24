import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ViewTransition } from "react";
import { Season } from "@/components/season/Season";
import { Motion } from "@/components/ui/Motion";
import { Nav } from "@/components/nav/Nav";
import { site } from "@/content/site";
import { seasonScript } from "@/lib/season";
import "./globals.css";

const display = localFont({ src: "../fonts/MonaSans-ExpandedExtraBold.woff2", weight: "800", variable: "--font-display", display: "swap" });
const sans = localFont({ src: "../fonts/MonaSans-Variable.woff2", weight: "200 900", variable: "--font-sans", display: "swap" });
const mono = localFont({ src: "../fonts/SplineSansMono-Variable.woff2", weight: "300 700", variable: "--font-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(`${site.url}/`),
  title: { default: site.title, template: `%s, ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.github }],
  alternates: { canonical: "./" },
  openGraph: { type: "website", title: site.title, description: site.description, siteName: site.name, locale: "en", images: [{ url: "og.jpg", width: 1200, height: 630, alt: "Rodrigo Dias, his name half under lime water" }] },
  twitter: { card: "summary_large_image", images: ["og.jpg"] },
};
export const viewport: Viewport = { themeColor: "#0a1613", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js");${seasonScript}` }} />
        <a className="skip" href="#content">Skip to content</a>
        <ViewTransition default="tide">{children}</ViewTransition>
        <Nav />
        <Motion />
        <Season />
      </body>
    </html>
  );
}
