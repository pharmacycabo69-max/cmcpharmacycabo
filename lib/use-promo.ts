"use client";

import { useSyncExternalStore } from "react";
import { promoActive } from "@/lib/promo";
import { useCampaign } from "@/lib/use-campaign";

const noop = () => () => {};
/**
 * true while the pharmacy promotion runs; false on the server, so prerendered HTML never carries an expired offer.
 * A seasonal campaign (lib/campaigns) replaces it while active: offers are not combined.
 */
export const usePromo = () => {
  const live = useSyncExternalStore(noop, () => promoActive(), () => false);
  const campaign = useCampaign();
  return live && !campaign;
};
