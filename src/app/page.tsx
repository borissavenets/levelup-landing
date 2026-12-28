import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Benefits } from "@/components/landing/Benefits";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { TrackOnMount } from "@/components/TrackOnMount";
import { en } from "@/messages/en";

export default function Home() {
  return (
    <>
      <TrackOnMount event="landing_view" />
      <main>
        <Hero title={en.hero.title} subtitle={en.hero.subtitle} />
        <HowItWorks />
        <Benefits />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
