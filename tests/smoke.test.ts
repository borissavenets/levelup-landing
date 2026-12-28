import { describe, expect, it } from "vitest";
import { en } from "@/messages/en";

describe("messages", () => {
  it("uses the spec's hero headline verbatim", () => {
    expect(en.hero.title).toBe("Turn your child's wishes into achievements.");
  });
});
