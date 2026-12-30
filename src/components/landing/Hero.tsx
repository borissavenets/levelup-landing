import Link from "next/link";
import { ChildPreview } from "@/components/preview/ChildPreview";
import { getTemplate } from "@/domain/templates";
import { en } from "@/messages/en";
import { primaryButton, secondaryButton } from "@/components/ui/styles";

const EXAMPLE = getTemplate("active-kid", "2027-01-04");

export function Hero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section id="hero" className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-16 pt-6 lg:grid-cols-[1fr_380px] lg:pt-12">
      <div className="flex flex-col gap-5">
        <div className="font-display text-lg font-extrabold text-accent drop-shadow-[0_0_8px_var(--color-accent)]">LEVEL UP</div>
        <div className="text-xs font-semibold uppercase tracking-widest text-accent-2">{en.landing.eyebrow}</div>
        <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
        <p className="max-w-xl text-base text-ink/80 sm:text-lg">{subtitle}</p>
        <div className="flex max-w-md flex-col gap-3 sm:flex-row">
          <Link href="/build" className={`${primaryButton} glow-pulse`}>{en.hero.cta}</Link>
          <a href="#how-it-works" className={secondaryButton}>{en.hero.secondaryCta}</a>
        </div>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink/60">
          {en.landing.facts.map((f, i) => (
            <li key={f} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true">·</span>}
              {f}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col items-center gap-2">
        <span className="text-xs font-semibold text-accent">{en.landing.tryIt}</span>
        <ChildPreview challenge={EXAMPLE} childName={en.landing.exampleKid} />
      </div>
    </section>
  );
}
