import type { Metadata, Viewport } from "next";
import { Exo_2, Inter, Orbitron } from "next/font/google";
import { cookies } from "next/headers";
import { en } from "@/messages/en";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { COOKIE, isUuid } from "@/lib/cookies";
import { isPriceId } from "@/domain/pricing";
import "./globals.css";

const orbitron = Orbitron({ variable: "--font-orbitron", subsets: ["latin"], weight: ["500", "800"] });
const exo2 = Exo_2({ variable: "--font-exo2", subsets: ["latin"], weight: ["700", "800"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "600", "800"] });

export const metadata: Metadata = {
  title: en.meta.title,
  description: en.meta.description,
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
  return (
    <html lang="en">
      <body className={`${orbitron.variable} ${exo2.variable} ${inter.variable} font-body antialiased`}>
        <AnalyticsProvider sid={isUuid(sid) ? sid : null} priceId={isPriceId(price) ? price : "monthly_599"} />
        {children}
      </body>
    </html>
  );
}
