"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { track } from "@/lib/track";
import { adEvent } from "@/lib/ad-pixels";
import { en } from "@/messages/en";
import { Card } from "@/components/ui/Card";
import { input, label, primaryButton, secondaryButton } from "@/components/ui/styles";

const t = en.checkout;

type Status = "idle" | "sending" | "invalid" | "failed" | "done";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot: people never see or fill it
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, consent, website }),
      });
      if (res.status === 204) {
        track("waitlist_joined");
        adEvent("Lead");
        setStatus("done");
      } else {
        setStatus(res.status === 400 ? "invalid" : "failed");
      }
    } catch {
      setStatus("failed");
    }
  }

  if (status === "done") {
    return (
      <Card tone="accent" className="flex flex-col gap-3 p-5 text-center">
        <div className="text-4xl" aria-hidden="true">🎉</div>
        <h1 className="font-display text-xl font-extrabold">{t.doneTitle}</h1>
        <p className="text-sm text-ink/80">{t.doneText}</p>
        <Link href="/build" className={secondaryButton}>{t.backToChallenge}</Link>
      </Card>
    );
  }

  const consentParts = t.consent.split("{privacy}");

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <h1 className="font-display text-2xl font-extrabold text-success">{t.notCharged}</h1>
      <p className="text-sm text-ink/80">{t.waitlistText}</p>

      <label className="flex flex-col gap-1.5">
        <span className={label}>{t.email}</span>
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          className={`${input} ${status === "invalid" ? "border-danger" : ""}`}
          placeholder={t.emailPlaceholder}
          value={email}
          maxLength={254}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={status === "invalid"}
        />
        {status === "invalid" && <span role="alert" className="text-xs text-danger">{t.invalidEmail}</span>}
      </label>

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
        </label>
      </div>

      <label className="flex items-start gap-2 text-sm text-ink/80">
        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-accent)]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          {consentParts[0]}
          <Link href="/privacy" className="underline">{t.privacyLink}</Link>
          {consentParts[1]}
        </span>
      </label>

      {status === "failed" && <p role="alert" className="text-sm text-warning">{t.failed}</p>}

      <button type="submit" className={primaryButton} disabled={!consent || !email.trim() || status === "sending"}>
        {status === "sending" ? t.joining : status === "failed" ? t.retry : t.join}
      </button>
    </form>
  );
}
