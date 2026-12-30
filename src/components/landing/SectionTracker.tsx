"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/** Scroll depth as numbers: one `section_viewed` per landing section, the first time half of it is on screen. */
export function SectionTracker({ ids }: { ids: readonly string[] }) {
  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || seen.has(e.target.id)) continue;
          seen.add(e.target.id);
          track("section_viewed", { section: e.target.id });
          observer.unobserve(e.target);
        }
      },
      { threshold: 0.5 },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);
  return null;
}
