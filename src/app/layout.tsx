import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/site";
import "./globals.css";
import "./editorial.css";
import "./film.css";
import "./brewing.css";
import "./collection.css";

const display = localFont({
  src: [
    { path: "../../public/fonts/origin-serif.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/origin-serif-italic.woff2", weight: "600", style: "italic" },
  ],
  display: "swap",
  variable: "--font-display",
});
const body = localFont({ src: "../../public/fonts/origin-sans.woff2", weight: "100 1000", display: "swap", variable: "--font-body" });

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: siteUrl, alternates: { canonical: "/" } } : {}),
  title: "ORIGIN — From Bean to Cup",
  description: "Every sip has a story. Follow a coffee cherry from mist-covered mountains to the cup and discover the ORIGIN collection.",
  openGraph: {
    title: "ORIGIN — From Bean to Cup",
    description: "Every sip has a story. Follow coffee from the plantation to your cup.",
    type: "website",
    siteName: "ORIGIN Coffee",
    ...(siteUrl ? { url: "/", images: [{ url: "/film/opening.webp", alt: "A roasted coffee bean in warm studio light" }] } : {}),
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-site-tone="night" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
