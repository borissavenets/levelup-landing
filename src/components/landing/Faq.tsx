import type { FaqItem } from "@/messages/faq";

/** Native <details> accordion: works without JavaScript and with screen readers. */
export function Faq({ items, title, id }: { items: FaqItem[]; title?: string; id?: string }) {
  return (
    <section id={id} className="flex flex-col gap-3">
      {title && <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{title}</h2>}
      <div className="flex flex-col gap-2">
        {items.map((i) => (
          <details key={i.q} className="group rounded-[14px] border border-edge bg-card px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
              {i.q}
              <span className="shrink-0 text-accent transition group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-2 text-sm text-ink/80">{i.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
