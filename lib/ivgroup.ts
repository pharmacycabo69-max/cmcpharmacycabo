import { placeLabel, zoneLabel } from "@/lib/booking";
import { IV } from "@/lib/ivtherapy";

/** Prefilled group message: people, place and area only (no names, no health details). */
export const groupWaHref = (people: number, place: string, zone: string) =>
  `https://wa.me/${IV.whatsapp}?text=${encodeURIComponent(`Hi! I'd like mobile IV therapy for a group of ${people}${place ? ` at a ${placeLabel(place).toLowerCase()}` : ""}${zone ? ` in ${zone === "corridor" ? "the Tourist Corridor" : zoneLabel(zone)}` : ""}. Please confirm availability and the total.`)}`;
