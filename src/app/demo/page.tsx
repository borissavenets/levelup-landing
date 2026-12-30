import type { Metadata } from "next";
import { DemoReel } from "@/components/demo/DemoReel";

export const metadata: Metadata = { title: "LEVEL UP demo", robots: { index: false, follow: false } };

/**
 * Hidden page used to record the product video. `?scale=3` renders the 360×640 reel at 1080×1920
 * for recording; without it the reel is shown centred at its design size.
 */
export default async function DemoPage({ searchParams }: { searchParams: Promise<{ scale?: string }> }) {
  const scale = Math.min(4, Math.max(1, Number((await searchParams).scale) || 1));
  return (
    <main className="flex min-h-dvh items-start justify-center bg-app">
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top center" }}>
        <DemoReel loop={scale === 1} />
      </div>
    </main>
  );
}
