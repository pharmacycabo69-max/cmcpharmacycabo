// Where (hotel/villa or clinic), area, place and people chosen on the IV pages, carried into the booking wizard (this tab only).
import type { PlaceId, ZoneId } from "@/lib/booking";
import { loadDraft, saveDraft } from "@/lib/draft";
import type { IvModality } from "@/lib/ivtherapy";

export type IvStart = { mod: IvModality; zone: ZoneId | ""; place: PlaceId | ""; people: number; /** Catalog filter (lib/ivpages.ts NEEDS). */ need: string; /** Group: how many of each drip. */ mix: Record<string, number> };
const EMPTY: IvStart = { mod: "mobile", zone: "", place: "", people: 1, need: "", mix: {} };
const START = "cmc_iv_start";
export const IV_DRAFT = "cmc_iv_booking";
/** Page and dialog the client left for Stripe, to reopen them if the payment is cancelled. */
export const IV_RETURN = "cmc_iv_return";

export const readIvStart = () => {
  const s = loadDraft<Partial<IvStart>>(START);
  return s && ({ ...EMPTY, ...s } as IvStart);
};

/** Saves the choice and updates a booking already in progress, so the latest choice always wins. */
export function saveIvStart(s: Partial<IvStart>) {
  const next = { ...EMPTY, ...readIvStart(), ...s } as IvStart;
  saveDraft(START, next);
  const d = loadDraft<Record<string, unknown>>(IV_DRAFT);
  if (d && (s.mod || s.people || s.zone || s.place)) saveDraft(IV_DRAFT, { ...d, mod: next.mod, zone: next.zone || d.zone, place: next.place || d.place, people: next.people, step: 1 });
}

/** Last card opened from the catalog, to come back to it. */
const SEEN = "cmc_iv_seen";
export const seenDrip = () => loadDraft<string>(SEEN) ?? "";
export const markSeen = (id: string) => saveDraft(SEEN, id);
