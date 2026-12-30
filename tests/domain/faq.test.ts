import { describe, expect, it } from "vitest";
import { checkoutFaq, landingFaq } from "@/messages/faq";

const all = (items: { q: string; a: string }[]) => items.map((i) => `${i.q} ${i.a}`).join(" ");

describe("landing FAQ", () => {
  it("states the visitor's pinned price, monthly, cancel anytime", () => {
    const text = all(landingFaq("$7.99"));
    expect(text).toContain("$7.99/month");
    expect(text).toMatch(/cancel anytime/i);
    expect(text).not.toContain("$5.99");
  });

  it("never promises a free trial or immediate access (fake door honesty)", () => {
    for (const items of [landingFaq("$5.99"), checkoutFaq()]) {
      const text = all(items).toLowerCase();
      expect(text).not.toMatch(/free trial|start today|start tonight|download now|available now/);
    }
  });

  it("answers the core parent objections", () => {
    const qs = landingFaq("$5.99").map((i) => i.q);
    expect(qs).toEqual(
      expect.arrayContaining([
        "How much does it cost?",
        "Does my kid need their own phone?",
        "Who checks that tasks are really done?",
        "What if my kid loses interest?",
      ]),
    );
  });
});

describe("checkout FAQ", () => {
  it("has the three questions asked at the moment of paying", () => {
    expect(checkoutFaq().map((i) => i.q)).toEqual([
      "Can I cancel anytime?",
      "Does my kid need their own phone?",
      "What do you know about my child?",
    ]);
  });
});
