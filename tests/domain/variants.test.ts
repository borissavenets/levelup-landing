import { describe, expect, it } from "vitest";
import { resolveVariant } from "@/domain/variants";
import { sanitizeProps } from "@/domain/analytics";

describe("resolveVariant", () => {
  it("takes the variant from the ad link on the first visit", () => {
    expect(resolveVariant(undefined, "habits")).toBe("habits");
  });

  it("never lets a later link change a pinned variant", () => {
    expect(resolveVariant("wish", "habits")).toBe("wish");
  });

  it("ignores an unknown variant in the link", () => {
    expect(resolveVariant(undefined, "xyz")).toBe("wish");
  });

  it("ignores a tampered cookie", () => {
    expect(resolveVariant("bad", null)).toBe("wish");
  });
});

describe("variant in analytics", () => {
  it("is an allowed property", () => {
    expect(sanitizeProps({ variant: "habits" })).toEqual({ variant: "habits" });
  });
});
