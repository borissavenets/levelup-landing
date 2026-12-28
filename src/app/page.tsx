import { en } from "@/messages/en";

export default function Home() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="font-display text-3xl font-extrabold text-accent">{en.hero.title}</h1>
    </main>
  );
}
