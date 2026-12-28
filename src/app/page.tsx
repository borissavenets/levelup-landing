import { cookies } from "next/headers";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Benefits } from "@/components/landing/Benefits";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { TrackOnMount } from "@/components/TrackOnMount";
import { COOKIE } from "@/lib/cookies";
import { isVariant } from "@/domain/variants";
import { en } from "@/messages/en";

export default async function Home() {
  const v = (await cookies()).get(COOKIE.variant)?.value;
  const copy = en.hero.variants[isVariant(v) ? v : "wish"];
  return (
    <>
      <TrackOnMount event="landing_view" />
      <main>
        <Hero title={copy.title} subtitle={copy.subtitle} />
        <HowItWorks />
        <Benefits />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
