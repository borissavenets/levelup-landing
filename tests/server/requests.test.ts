import { describe, expect, it } from "vitest";
import { parseDraftBody, parseStatusBody, parseWaitlistBody } from "@/server/requests";
import { getTemplate } from "@/domain/templates";

describe("parseWaitlistBody", () => {
  it("normalises the email", () => {
    expect(parseWaitlistBody({ email: "  Mom@Example.COM ", consent: true, website: "" })).toEqual({ ok: true, email: "mom@example.com" });
  });

  it("requires consent", () => {
    expect(parseWaitlistBody({ email: "mom@example.com", website: "" })).toEqual({ ok: false, reason: "invalid" });
  });

  it("flags a filled honeypot as a bot", () => {
    expect(parseWaitlistBody({ email: "mom@example.com", consent: true, website: "x" })).toEqual({ ok: false, reason: "bot" });
  });

  it("rejects a malformed email", () => {
    expect(parseWaitlistBody({ email: "nope", consent: true, website: "" })).toEqual({ ok: false, reason: "invalid" });
  });

  it("rejects a non-object body", () => {
    expect(parseWaitlistBody("mom@example.com")).toEqual({ ok: false, reason: "invalid" });
  });
});

describe("parseDraftBody", () => {
  it("accepts a template challenge", () => {
    expect(parseDraftBody({ challenge: getTemplate("learning", "2027-01-04") }).ok).toBe(true);
  });

  it("never keeps the child's name", () => {
    const r = parseDraftBody({ challenge: { ...getTemplate("learning", "2027-01-04"), childName: "Max" } });
    expect(r.ok && r.challenge).not.toHaveProperty("childName");
  });

  it("rejects an invalid challenge", () => {
    expect(parseDraftBody({ challenge: { title: "" } })).toEqual({ ok: false });
  });
});

describe("parseStatusBody", () => {
  it("accepts checkout steps", () => {
    expect(parseStatusBody({ status: "checkout_started" })).toEqual({ ok: true, status: "checkout_started" });
  });

  it("does not let the client mark itself waitlisted", () => {
    expect(parseStatusBody({ status: "waitlisted" })).toEqual({ ok: false });
  });
});
