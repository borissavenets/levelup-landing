import Link from "next/link";
import { CONTACT_FALLBACK, CONTACT_WITH_EMAIL, type LegalDoc } from "@/messages/legal.en";
import { Footer } from "@/components/landing/Footer";

export function LegalPage({ doc }: { doc: LegalDoc }) {
  const contact = process.env.CONTACT_EMAIL?.trim();
  const [before, after] = CONTACT_WITH_EMAIL.split("{email}");
  return (
    <>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
        <Link href="/" className="font-display text-base font-extrabold text-accent">LEVEL UP</Link>
        <div>
          <h1 className="font-display text-2xl font-extrabold">{doc.title}</h1>
          <p className="mt-1 text-xs text-ink/60">{doc.updated}</p>
        </div>
        <p className="text-ink/80">{doc.intro}</p>
        {doc.sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-2">
            <h2 className="font-semibold">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="text-sm text-ink/80">{p}</p>
            ))}
          </section>
        ))}
        <p className="text-sm text-ink/80">
          {contact ? (
            <>
              {before}
              <a href={`mailto:${contact}`} className="underline">{contact}</a>
              {after}
            </>
          ) : (
            CONTACT_FALLBACK
          )}
        </p>
      </main>
      <Footer />
    </>
  );
}
