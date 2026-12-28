// Prices are configuration, not UI. Each visitor sees exactly one price, pinned on the first visit.

export const PRICES = [
  { id: "monthly_599", amount: 599, currency: "USD", interval: "month" },
  { id: "monthly_799", amount: 799, currency: "USD", interval: "month" },
] as const;

export type PriceId = (typeof PRICES)[number]["id"];
export type Price = (typeof PRICES)[number];

const FALLBACK: PriceId = "monthly_599";

export const isPriceId = (v: unknown): v is PriceId => PRICES.some((p) => p.id === v);

export function priceById(id: PriceId): Price {
  return PRICES.find((p) => p.id === id)!;
}

function fromParam(param: string | null): PriceId | null {
  if (!param) return null;
  if (isPriceId(param)) return param;
  const byAmount = PRICES.find((p) => String(p.amount) === param);
  return byAmount ? byAmount.id : null;
}

/** Pinned cookie wins; otherwise the ad link's `?price=599|799`; otherwise the configured default. */
export function resolvePriceId(existingCookie: string | undefined, param: string | null, fallback: string | undefined): PriceId {
  if (isPriceId(existingCookie)) return existingCookie;
  return fromParam(param) ?? (isPriceId(fallback) ? fallback : FALLBACK);
}

export function formatPrice(amount: number, currency = "USD", locale = "en-US"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount / 100);
}

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export function pickUtm(params: URLSearchParams): Record<string, string> | null {
  const out: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const v = params.get(k);
    if (v) out[k] = v.slice(0, 100);
  }
  return Object.keys(out).length ? out : null;
}
