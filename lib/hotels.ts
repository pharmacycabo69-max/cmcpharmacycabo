import type { ZoneId } from "@/lib/booking";
import { STAYS } from "@/lib/stays";

/** Derived from lib/stays.ts, the single list of where guests stay. */

/**
 * Area of each hotel delivery page (the 28 pages in deliveryAreas()). Used to filter /delivery-areas by city and
 * to pre-select the area when a guest books a doctor or IV from a hotel page. Pacific-side resorts west of
 * Cabo San Lucas (Pedregal, Diamante, Quivira, Land's End) count as Cabo San Lucas; resorts between both towns
 * as the Tourist Corridor. A page not listed here shows under "All" only.
 */
export const HOTEL_ZONE: Record<string, ZoneId> = Object.fromEntries(STAYS.filter((s) => s.page && s.zone).map((s) => [s.page!, s.zone as ZoneId]));

export const hotelZone = (slug: string): ZoneId | "" => HOTEL_ZONE[slug] ?? "";

/** Display name of each hotel page (same as hotelName(page.title)); used by the Concierge, which runs in the browser. */
export const HOTEL_NAME: Record<string, string> = Object.fromEntries(STAYS.filter((s) => s.page).map((s) => [s.page!, s.name]));
