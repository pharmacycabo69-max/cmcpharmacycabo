import type { PlaceId, ZoneId } from "@/lib/booking";
import { STAYS, type StayKind } from "@/lib/stays";

/**
 * Places a guest can pick besides the hotel guides: derived from lib/stays.ts (single source since 18 Dec 2026).
 * Kept for the pages that list areas served. Regional destinations are outside the confirmed delivery area.
 */
export type Kind = StayKind;
export type Place = { name: string; zone: ZoneId | ""; kind: Kind; place: PlaceId; also?: string };
export const EXTRA_PLACES: Place[] = STAYS.filter((s) => !s.page).map(({ name, zone, kind, place, also }) => ({ name, zone, kind, place, also }));
