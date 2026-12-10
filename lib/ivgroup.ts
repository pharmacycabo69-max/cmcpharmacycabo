import { placeLabel, zoneLabel } from "@/lib/booking";
import { tr } from "@/lib/lang";
import { waHref } from "@/lib/whatsapp";

/** Group message from the catalog: how many people want each drip. */
export const groupMixHref = (people: number, mix: { name: string; n: number }[], es = false) => {
  const each = mix.map((x) => `${x.n} × ${x.name}`).join(", ");
  return waHref(es
    ? `¡Hola! Quiero sueroterapia a domicilio para un grupo de ${people}${each ? `: ${each}` : ""}. Por favor confírmenme disponibilidad y el total.`
    : `Hi! I'd like mobile IV therapy for a group of ${people}${each ? `: ${each}` : ""}. Please confirm availability and the total.`);
};

/** Prefilled group message: people, drip, place and area only (no names, no health details). */
export const groupWaHref = (people: number, place: string, zone: string, es = false, drip = "") => waHref(es
  ? `¡Hola! Quiero sueroterapia a domicilio${drip ? ` (${drip})` : ""} para un grupo de ${people}${place ? ` en ${tr("es", placeLabel(place)).toLowerCase()}` : ""}${zone ? ` en ${zone === "corridor" ? "el Corredor Turístico" : zoneLabel(zone)}` : ""}. Por favor confírmenme disponibilidad y el total.`
  : `Hi! I'd like mobile IV therapy${drip ? ` (${drip})` : ""} for a group of ${people}${place ? ` at a ${placeLabel(place).toLowerCase()}` : ""}${zone ? ` in ${zone === "corridor" ? "the Tourist Corridor" : zoneLabel(zone)}` : ""}. Please confirm availability and the total.`);
