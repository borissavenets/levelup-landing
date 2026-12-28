import { describe, expect, it } from "vitest";
import { formatPrice, pickUtm, priceById, resolvePriceId } from "@/domain/pricing";

describe("resolvePriceId", () => {
  it("takes the price from the ad link on the first visit", () => {
    expect(resolvePriceId(undefined, "799", "monthly_599")).toBe("monthly_799");
  });

  it("accepts the full price id in the link", () => {
    expect(resolvePriceId(undefined, "monthly_799", undefined)).toBe("monthly_799");
  });

  it("never lets a later link change a pinned price", () => {
    expect(resolvePriceId("monthly_599", "799", "monthly_799")).toBe("monthly_599");
  });

  it("ignores an unknown price in the link", () => {
    expect(resolvePriceId(undefined, "1", "monthly_799")).toBe("monthly_799");
  });

  it("falls back to $5.99 when the default is misconfigured", () => {
    expect(resolvePriceId(undefined, "abc", "garbage")).toBe("monthly_599");
  });

  it("ignores a tampered cookie", () => {
    expect(resolvePriceId("hacked", null, undefined)).toBe("monthly_599");
  });
});

describe("formatPrice", () => {
  it("formats cents as US dollars", () => {
    expect(formatPrice(599)).toBe("$5.99");
    expect(formatPrice(799)).toBe("$7.99");
  });

  it("knows each price's amount", () => {
    expect(priceById("monthly_799").amount).toBe(799);
  });
});

describe("pickUtm", () => {
  it("keeps only utm parameters", () => {
    expect(pickUtm(new URLSearchParams("utm_source=fb&x=1"))).toEqual({ utm_source: "fb" });
  });

  it("returns null without utm parameters", () => {
    expect(pickUtm(new URLSearchParams("price=799"))).toBeNull();
  });

  it("caps long values", () => {
    expect(pickUtm(new URLSearchParams(`utm_campaign=${"a".repeat(300)}`))?.utm_campaign).toHaveLength(100);
  });
});
