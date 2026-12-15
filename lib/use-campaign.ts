"use client";

import { useSyncExternalStore } from "react";
import { activeCampaign, isPreviewHost, type Campaign } from "@/lib/campaigns";

const KEY = "cmc-campaign-preview";

/** Preview hosts (Vercel previews, localhost) or ?campaign=preview, remembered for this tab. Never on production by default. */
function previewAllowed(): boolean {
  try {
    const q = new URLSearchParams(location.search).get("campaign");
    if (q === "preview") sessionStorage.setItem(KEY, "1");
    if (q === "off") sessionStorage.removeItem(KEY);
    return isPreviewHost(location.hostname) || sessionStorage.getItem(KEY) === "1";
  } catch { return false; }
}

let cache: { at: number; v: Campaign | null } = { at: 0, v: null };
const snapshot = () => {
  const now = Date.now();
  if (now - cache.at > 60_000 || !cache.at) cache = { at: now, v: activeCampaign(now, previewAllowed()) };
  return cache.v;
};
const noop = () => () => {};

/**
 * The seasonal campaign to show, or null. Always null on the server, so static pages never keep a finished campaign
 * and nothing seasonal is indexed; the banner appears after hydration in places below the first screen (no layout shift).
 */
export const useCampaign = () => useSyncExternalStore(noop, snapshot, () => null);
