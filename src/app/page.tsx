import { cookies } from "next/headers";
import { Hero } from "@/components/landing/Hero";
import { PainStrip } from "@/components/landing/PainStrip";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ParentConfirm } from "@/components/landing/ParentConfirm";
import { Benefits } from "@/components/landing/Benefits";
import { SafetyStrip } from "@/components/landing/SafetyStrip";
import { FounderNote } from "@/components/landing/FounderNote";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { TrackOnMount } from "@/components/TrackOnMount";
import { SectionTracker } from "@/components/landing/SectionTracker";
import { COOKIE } from "@/lib/cookies";
import { isVariant } from "@/domain/variants";
import { formatPrice, isPriceId, priceById } from "@/domain/pricing";
import { en } from "@/messages/en";
import { landingFaq } from "@/messages/faq";

const SECTIONS = ["hero", "pain", "how-it-works", "you-confirm", "benefits", "safety", "founder", "faq", "get-started"] as const;

export default async function Home() {
  const jar = await cookies();
  const v = jar.get(COOKIE.variant)?.value;
  const p = jar.get(COOKIE.price)?.value;
  const copy = en.hero.variants[isVariant(v) ? v : "wish"];
  // The FAQ shows the same pinned price as checkout, so checkout is never a surprise.
  const price = priceById(isPriceId(p) ? p : "monthly_599");
  return (
    <>
      <TrackOnMount event="landing_view" />
      <SectionTracker ids={SECTIONS} />
      <main>
        <Hero title={copy.title} subtitle={copy.subtitle} />
        <PainStrip />
        <HowItWorks />
        <ParentConfirm />
        <Benefits />
        <SafetyStrip />
        <FounderNote />
        <div className="mx-auto w-full max-w-3xl px-4 py-14">
          <Faq id="faq" title={en.landing.faqTitle} items={landingFaq(formatPrice(price.amount, price.currency))} />
        </div>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
