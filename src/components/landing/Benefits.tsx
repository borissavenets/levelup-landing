import { en } from "@/messages/en";

export function Benefits() {
  return (
    <section id="benefits" className="mx-auto w-full max-w-6xl px-4 py-14">
      <h2 className="mb-8 font-display text-2xl font-extrabold sm:text-3xl">{en.landing.benefitsTitle}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {en.landing.benefits.map((b) => (
          <li key={b.title} className="flex gap-3 rounded-[14px] border border-edge bg-card p-4">
            <span className="text-2xl" aria-hidden="true">{b.emoji}</span>
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold">{b.title}</h3>
              <p className="text-sm text-ink/70">{b.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
