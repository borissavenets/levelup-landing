import type { Metadata, Viewport } from "next";
import { Exo_2, Inter, Orbitron } from "next/font/google";
import { cookies } from "next/headers";
import { en } from "@/messages/en";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { AdPixels } from "@/components/AdPixels";
import { COOKIE, isUuid } from "@/lib/cookies";
import { isPriceId } from "@/domain/pricing";
import { isVariant } from "@/domain/variants";
import "./globals.css";

const orbitron = Orbitron({ variable: "--font-orbitron", subsets: ["latin"], weight: ["500", "800"] });
const exo2 = Exo_2({ variable: "--font-exo2", subsets: ["latin"], weight: ["700", "800"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "600", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://levelup-landing-psi.vercel.app"),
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
