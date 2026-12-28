import { describe, expect, it } from "vitest";
import { sanitizeProps } from "@/domain/analytics";

describe("sanitizeProps", () => {
  it("drops private text and anything not on the allow-list", () => {
    expect(
      sanitizeProps({ template_id: "learning", title: "Read daily", childName: "Max", task_count: 3, reward: { title: "Bike" } }),
    ).toEqual({ template_id: "learning", task_count: 3 });
  });

  it("never passes an email through", () => {
    expect(sanitizeProps({ email: "mom@example.com", price_id: "monthly_599" })).toEqual({ price_id: "monthly_599" });
  });

  it("caps string length", () => {
    expect(sanitizeProps({ wish_type: "x".repeat(100) }).wish_type).toHaveLength(40);
  });

  it("drops non-primitive values even for allowed keys", () => {
    expect(sanitizeProps({ category: ["health"] })).toEqual({});
  });
});
