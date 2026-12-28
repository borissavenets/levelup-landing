import Link from "next/link";
import { en } from "@/messages/en";

/** Server component: the contact address comes from CONTACT_EMAIL and is hidden while unset. */
export function Footer() {
  const contact = process.env.CONTACT_EMAIL?.trim();
  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-edge px-4 py-6 text-xs text-ink/60">
      <span className="font-display font-extrabold text-accent">LEVEL UP</span>
      <nav className="flex flex-wrap gap-4">
        <Link href="/terms" className="hover:text-ink">{en.landing.footer.terms}</Link>
        <Link href="/privacy" className="hover:text-ink">{en.landing.footer.privacy}</Link>
        {contact && <a href={`mailto:${contact}`} className="hover:text-ink">{en.landing.footer.contact}</a>}
      </nav>
    </footer>
  );
}
