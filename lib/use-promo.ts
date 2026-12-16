"use client";

import { useSyncExternalStore } from "react";
import { promoActive } from "@/lib/promo";
import { useCampaign } from "@/lib/use-campaign";

const noop = () => () => {};
/**
 * true while the pharmacy promotion runs; false on the server, so prerendered HTML never carries an expired offer.
 * A seasonal campaign with a different offer replaces it while active (offers are not combined); one that presents
 * this same promotion (pharmacyPromo) keeps it on, so the team still sees the promo line in requests.
 */
export const usePromo = () => {
  const live = useSyncExternalStore(noop, () => promoActive(), () => false);
  const campaign = useCampaign();
  return live && (!campaign || !!campaign.pharmacyPromo);
};
