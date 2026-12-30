import { en } from "@/messages/en";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-14">
      <h2 className="mb-8 font-display text-2xl font-extrabold sm:text-3xl">{en.landing.howTitle}</h2>
      <div className="grid items-start gap-8 lg:grid-cols-[320px_1fr]">
        {/* Muted, inline, looping product walk-through (also used as the ad creative). */}
        <video
          className="mx-auto w-full max-w-[300px] rounded-[28px] border border-edge shadow-[0_0_40px_color-mix(in_srgb,var(--color-accent-2)_30%,transparent)]"
          src="/video/demo.mp4"
          poster="/video/demo-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={en.landing.videoLabel}
        />
        <ol className="flex flex-col gap-3">
          {en.landing.how.map((step, i) => (
            <li key={step.title} className="flex gap-3 rounded-[14px] border border-edge bg-card p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-accent to-accent-2 font-display text-xs font-extrabold text-[#05060d]">
                {i + 1}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-sm font-extrabold">
                  <span aria-hidden="true">{step.emoji} </span>
                  {step.title}
                </h3>
                <p className="text-sm text-ink/70">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
