import { placeLabel, zoneLabel } from "@/lib/booking";
import { tr } from "@/lib/lang";
import { waHref } from "@/lib/whatsapp";

/** Prefilled group message: people, place and area only (no names, no health details). */
export const groupWaHref = (people: number, place: string, zone: string, es = false) => waHref(es
  ? `¡Hola! Quiero sueroterapia a domicilio para un grupo de ${people}${place ? ` en ${tr("es", placeLabel(place)).toLowerCase()}` : ""}${zone ? ` en ${zone === "corridor" ? "el Corredor Turístico" : zoneLabel(zone)}` : ""}. Por favor confírmenme disponibilidad y el total.`
  : `Hi! I'd like mobile IV therapy for a group of ${people}${place ? ` at a ${placeLabel(place).toLowerCase()}` : ""}${zone ? ` in ${zone === "corridor" ? "the Tourist Corridor" : zoneLabel(zone)}` : ""}. Please confirm availability and the total.`);
