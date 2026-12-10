// Area, place and number of people chosen on /iv-therapy, carried into the booking wizard (this tab only).
import type { PlaceId, ZoneId } from "@/lib/booking";
import { loadDraft, saveDraft } from "@/lib/draft";

export type IvStart = { zone: ZoneId | ""; place: PlaceId | ""; people: number };
const START = "cmc_iv_start";
export const IV_DRAFT = "cmc_iv_booking";

export const readIvStart = () => loadDraft<IvStart>(START);

/** Saves the choice and updates a booking already in progress, so the latest choice always wins. */
export function saveIvStart(s: IvStart) {
  saveDraft(START, s);
  const d = loadDraft<Record<string, unknown>>(IV_DRAFT);
  if (d) saveDraft(IV_DRAFT, { ...d, mod: "mobile", zone: s.zone || d.zone, place: s.place || d.place, people: s.people, step: 1 });
}
