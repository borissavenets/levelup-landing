// Visitor cookies. Not httpOnly: the browser reads them for analytics. None holds personal data.
export const COOKIE = { sid: "lu_sid", price: "lu_price", variant: "lu_variant", utm: "lu_utm" } as const;
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const isUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export function parseUtmCookie(raw: string | undefined): Record<string, string> | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const out: Record<string, string> = {};
    for (const [k, val] of Object.entries(v)) if (k.startsWith("utm_") && typeof val === "string") out[k] = val.slice(0, 100);
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
}
