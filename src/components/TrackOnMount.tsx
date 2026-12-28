"use client";

import { useEffect } from "react";
import type { EventName } from "@/domain/analytics";
import { track } from "@/lib/track";

/** Fires one funnel event when a (server-rendered) page mounts. */
export function TrackOnMount({ event }: { event: EventName }) {
  useEffect(() => {
    track(event);
  }, [event]);
  return null;
}
