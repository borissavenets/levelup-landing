import Link from "next/link";
import { en } from "@/messages/en";
import { primaryButton } from "@/components/ui/styles";

export function FinalCta() {
  return (
    <section id="get-started" className="mx-auto w-full max-w-3xl px-4 py-16 text-center">
      <div className="flex flex-col items-center gap-4 rounded-[20px] border border-accent-2 bg-card p-6 shadow-[0_0_40px_color-mix(in_srgb,var(--color-accent-2)_25%,transparent)] sm:p-10">
        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{en.landing.finalTitle}</h2>
        <p className="text-ink/80">{en.landing.finalText}</p>
        <Link href="/build" className={`${primaryButton} max-w-sm`}>{en.hero.cta}</Link>
      </div>
    </section>
  );
}
