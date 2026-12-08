"use client";

import { useEffect } from "react";
import { trackOnce, type TrackEvent, type TrackParams } from "@/lib/track";

/** Sends one conversion event when a confirmation page is shown (once per key in this tab). Also clears drafts. */
export function TrackOnLoad({ event, onceKey, params, clear }: { event: TrackEvent; onceKey: string; params?: TrackParams; clear?: string[] }) {
  useEffect(() => {
    trackOnce(onceKey, event, params);
    try { clear?.forEach((k) => sessionStorage.removeItem(k)); } catch { /* storage blocked */ }
  }, [event, onceKey, params, clear]);
  return null;
}
