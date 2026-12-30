"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Challenge } from "@/domain/challenge";
import { isReadyForCheckout } from "@/domain/challenge";
import { loadState } from "@/domain/builder";
import { localToday } from "@/domain/preview";
import { formatPrice, priceById, type PriceId } from "@/domain/pricing";
import { fetchServerDraft, postStatus, readLocal } from "@/lib/draft-sync";
import { track } from "@/lib/track";
import { adEvent } from "@/lib/ad-pixels";
import { en } from "@/messages/en";
import { Card } from "@/components/ui/Card";
import { primaryButton } from "@/components/ui/styles";
import { ParentPreview } from "@/components/preview/ParentPreview";
import { WaitlistForm } from "./WaitlistForm";
import { SafetyStrip } from "@/components/landing/SafetyStrip";
import { Faq } from "@/components/landing/Faq";
import { checkoutFaq } from "@/messages/faq";

const t = en.checkout;

/** Real price, no card fields. "Start subscription" reveals the early access list instead of charging. */
export function CheckoutView({ priceId }: { priceId: PriceId }) {
  const router = useRouter();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [stage, setStage] = useState<"offer" | "waitlist">("offer");
  const [details, setDetails] = useState(false);
  const viewed = useRef(false);
  const price = priceById(priceId);

  useEffect(() => {
    let cancelled = false;
    const today = localToday();
    const show = (c: Challenge | null | undefined) => {
      if (cancelled) return;
      if (!c || !isReadyForCheckout(c, today).ok) {
        router.replace("/build");
        return;
      }
      setChallenge(c);
      if (!viewed.current) {
        viewed.current = true;
        track("checkout_viewed", { template_id: c.templateId ?? "blank", scenario_type: c.scenario });
        void postStatus("checkout_viewed");
      }
    };
    const local = loadState(readLocal())?.challenge;
    // Browsers that block storage and arrive by a full page load: fall back to the server copy.
    if (local) show(local);
    else void fetchServerDraft().then(show);
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!challenge) {
    return <div className="mx-auto mt-24 h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-label="Loading" />;
  }

  function subscribe() {
    track("checkout_started", { template_id: challenge!.templateId ?? "blank", scenario_type: challenge!.scenario });
    adEvent("InitiateCheckout", price.amount);
    void postStatus("checkout_started");
    setStage("waitlist");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const legal = t.terms.split(/(\{terms\}|\{privacy\})/);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-8">
      <div className="font-display text-base font-extrabold text-accent drop-shadow-[0_0_8px_var(--color-accent)]">LEVEL UP</div>

      {stage === "offer" ? (
        <>
          <h1 className="font-display text-xl font-extrabold">{t.title}</h1>
          <Card tone="accent" className="flex flex-col gap-3 p-4">
            <div className="text-sm font-semibold text-ink/80">{t.plan}</div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold">{formatPrice(price.amount, price.currency)}</span>
              <span className="text-sm text-ink/70">{t.perMonth}</span>
            </div>
            <div className="text-xs text-ink/70">{t.billing} · {t.cancel}</div>
            <div className="text-xs font-semibold text-accent">{en.landing.foundingNote}</div>
            <ul className="flex flex-col gap-1.5 text-sm">
              {t.includes.map((line) => (
                <li key={line} className="flex gap-2"><span className="text-success" aria-hidden="true">✓</span>{line}</li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 text-sm"><span className="text-ink/60">{t.summary}: </span><span className="break-words font-semibold">{challenge.title}</span></span>
              <button type="button" className="shrink-0 text-xs font-semibold text-accent" onClick={() => setDetails((d) => !d)} aria-expanded={details}>
                {details ? t.hideSummary : t.showSummary}
              </button>
            </div>
          </Card>
          {details && <ParentPreview challenge={challenge} />}

          <button type="button" className={`${primaryButton} glow-pulse`} onClick={subscribe}>{t.subscribe}</button>
          <p className="text-center text-[11px] text-ink/60">
            {legal.map((part, i) =>
              part === "{terms}" ? <Link key={i} href="/terms" className="underline">{t.termsLink}</Link>
              : part === "{privacy}" ? <Link key={i} href="/privacy" className="underline">{t.privacyLink}</Link>
              : <span key={i}>{part}</span>,
            )}
          </p>
          <SafetyStrip compact />
          <Faq items={checkoutFaq()} />
          <Link href="/build" className="text-center text-sm text-ink/60">{t.back}</Link>
        </>
      ) : (
        <WaitlistForm />
      )}
    </div>
  );
}
