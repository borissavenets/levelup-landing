import { en } from "@/messages/en";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-14">
      <h2 className="mb-8 font-display text-2xl font-extrabold sm:text-3xl">{en.landing.howTitle}</h2>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {en.landing.how.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-2 rounded-[14px] border border-edge bg-card p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-accent to-accent-2 font-display text-xs font-extrabold text-[#05060d]">
                {i + 1}
              </span>
              <span className="text-2xl" aria-hidden="true">{step.emoji}</span>
            </div>
            <h3 className="font-display text-sm font-extrabold">{step.title}</h3>
            <p className="text-sm text-ink/70">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
