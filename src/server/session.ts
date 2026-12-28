import "server-only";
import { COOKIE, isUuid, parseUtmCookie } from "@/lib/cookies";
import { isPriceId, type PriceId } from "@/domain/pricing";
import { isVariant, type Variant } from "@/domain/variants";

export interface Session { sid: string | null; priceId: PriceId; variant: Variant; utm: Record<string, string> | null; country: string | null }

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) {
      try {
        return decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

/** Visitor context for API routes. The price comes only from the pinned cookie, never from the request body. */
export function readSession(req: Request): Session {
  const header = req.headers.get("cookie");
  const sid = readCookie(header, COOKIE.sid);
  const price = readCookie(header, COOKIE.price);
  const variant = readCookie(header, COOKIE.variant);
  const country = req.headers.get("x-vercel-ip-country");
  return {
    sid: isUuid(sid) ? sid : null,
    priceId: isPriceId(price) ? price : "monthly_599",
    variant: isVariant(variant) ? variant : "wish",
    utm: parseUtmCookie(readCookie(header, COOKIE.utm)),
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
  };
}
