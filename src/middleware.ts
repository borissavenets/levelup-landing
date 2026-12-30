import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, COOKIE_MAX_AGE, isUuid } from "@/lib/cookies";
import { pickUtm, resolvePriceId } from "@/domain/pricing";
import { resolveVariant } from "@/domain/variants";

/** First visit: anonymous session id, pinned price and message variant, first-touch UTM. Later visits never overwrite them. */
export function middleware(request: NextRequest) {
  const set: Record<string, string> = {};
  const { searchParams } = request.nextUrl;

  if (!isUuid(request.cookies.get(COOKIE.sid)?.value)) set[COOKIE.sid] = crypto.randomUUID();

  const existingPrice = request.cookies.get(COOKIE.price)?.value;
  const price = resolvePriceId(existingPrice, searchParams.get("price"), process.env.DEFAULT_PRICE_ID);
  if (price !== existingPrice) set[COOKIE.price] = price;

  const existingVariant = request.cookies.get(COOKIE.variant)?.value;
  const variant = resolveVariant(existingVariant, searchParams.get("v"));
  if (variant !== existingVariant) set[COOKIE.variant] = variant;

  if (!request.cookies.has(COOKIE.utm)) {
    const utm = pickUtm(searchParams);
    if (utm) set[COOKIE.utm] = JSON.stringify(utm);
  }

  if (!Object.keys(set).length) return NextResponse.next();

  // Also set them on the request so server components see them on this very first response.
  for (const [name, value] of Object.entries(set)) request.cookies.set(name, value);
  const response = NextResponse.next({ request });
  for (const [name, value] of Object.entries(set)) {
    response.cookies.set(name, value, {
      path: "/",
      maxAge: COOKIE_MAX_AGE,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!api|ingest|_next/static|_next/image|favicon.ico|icons|opengraph-image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)"],
};
