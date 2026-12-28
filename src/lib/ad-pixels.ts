"use client";

// Conversion signals for ad platforms, so Meta / Google can optimise for parents who reach checkout.
// Only event names and the price ever go out: never challenge texts, names or emails. Never "Purchase".

type AdEventName = "InitiateCheckout" | "Lead";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID;
const GADS_LABELS: Record<AdEventName, string | undefined> = {
  InitiateCheckout: process.env.NEXT_PUBLIC_GADS_LABEL_CHECKOUT,
  Lead: process.env.NEXT_PUBLIC_GADS_LABEL_LEAD,
};

/** No-op when the pixel scripts aren't loaded (IDs unset). `priceCents` is sent only with InitiateCheckout. */
export function adEvent(name: AdEventName, priceCents?: number): void {
  const value = name === "InitiateCheckout" && priceCents !== undefined ? { value: priceCents / 100, currency: "USD" } : undefined;
  try {
    window.fbq?.("track", name, value);
    const label = GADS_LABELS[name];
    if (GADS_ID && label) window.gtag?.("event", "conversion", { send_to: `${GADS_ID}/${label}`, ...value });
  } catch {
    // A blocked or broken pixel must never break the page.
  }
}
