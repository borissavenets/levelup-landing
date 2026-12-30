import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import { en } from "@/messages/en";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { AdPixels } from "@/components/AdPixels";
import { COOKIE, isUuid } from "@/lib/cookies";
import { isPriceId } from "@/domain/pricing";
import { isVariant } from "@/domain/variants";
import "./globals.css";

// Self-hosted (latin, variable weight): builds no longer depend on Google Fonts, whose
// extension-less font URLs broke next/font/google on Vercel.
const orbitron = localFont({ src: "./fonts/orbitron.woff2", variable: "--font-orbitron", weight: "400 900", display: "swap" });
const exo2 = localFont({ src: "./fonts/exo2.woff2", variable: "--font-exo2", weight: "100 900", display: "swap" });
const inter = localFont({ src: "./fonts/inter.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://levelup-lp.vercel.app"),
  title: en.meta.title,
  description: en.meta.description,
  openGraph: {
    title: en.meta.title,
    description: en.meta.description,
    siteName: "LEVEL UP",
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: en.meta.title, description: en.meta.description },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07081a",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const jar = await cookies();
  const sid = jar.get(COOKIE.sid)?.value;
  const price = jar.get(COOKIE.price)?.value;
  const variant = jar.get(COOKIE.variant)?.value;
  return (
    <html lang="en">
      <body className={`${orbitron.variable} ${exo2.variable} ${inter.variable} font-body antialiased`}>
        <AnalyticsProvider
          sid={isUuid(sid) ? sid : null}
          priceId={isPriceId(price) ? price : "monthly_599"}
          variant={isVariant(variant) ? variant : "wish"}
        />
        <AdPixels />
        {children}
      </body>
    </html>
  );
}
