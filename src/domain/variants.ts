// Ad message variants: the hero matches the ad the visitor clicked. Pinned on the first visit, like the price.

export const VARIANTS = ["wish", "habits"] as const;
export type Variant = (typeof VARIANTS)[number];

export const isVariant = (v: unknown): v is Variant => VARIANTS.includes(v as Variant);

export function resolveVariant(existingCookie: string | undefined, param: string | null): Variant {
  if (isVariant(existingCookie)) return existingCookie;
  return isVariant(param) ? param : "wish";
}
