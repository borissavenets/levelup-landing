"use client";

import { useEffect, useRef, useState } from "react";
import type { Challenge } from "@/domain/challenge";
import { track } from "@/lib/track";
import { en } from "@/messages/en";
import { ChildPreview } from "./ChildPreview";
import { ParentPreview } from "./ParentPreview";

/** Parent / Kid toggle. `own` marks the parent's own challenge (not an example) for the preview event. */
export function PreviewPanel({ challenge, childName, own }: { challenge: Challenge; childName: string; own: boolean }) {
  const [view, setView] = useState<"child" | "parent">("child");
  const reported = useRef(false);

  useEffect(() => {
    if (own && view === "child" && !reported.current) {
      reported.current = true;
      track("child_preview_viewed", { template_id: challenge.templateId ?? "blank", scenario_type: challenge.scenario });
    }
  }, [own, view, challenge.templateId, challenge.scenario]);

  const tabs = [
    ["child", en.preview.childTab],
    ["parent", en.preview.parentTab],
  ] as const;

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" className="mx-auto flex rounded-full border border-edge bg-card-solid p-1 text-xs font-semibold">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={`min-h-9 rounded-full px-4 transition ${view === id ? "bg-gradient-to-r from-accent to-accent-2 text-[#05060d]" : "text-ink/80"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "child" ? (
        <ChildPreview key={JSON.stringify(challenge)} challenge={challenge} childName={childName} />
      ) : (
        <ParentPreview challenge={challenge} />
      )}
    </div>
  );
}
