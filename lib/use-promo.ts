"use client";

import { useSyncExternalStore } from "react";
import { promoActive } from "@/lib/promo";

const noop = () => () => {};
/** true while the pharmacy promotion runs; false on the server, so prerendered HTML never carries an expired offer. */
export const usePromo = () => useSyncExternalStore(noop, () => promoActive(), () => false);
