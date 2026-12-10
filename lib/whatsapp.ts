// WhatsApp links. One line (lib/site.ts) and one short first message per kind of page, in the visitor's language.
// The text never carries symptoms, medicines, names or room numbers; analytics drops it (only wa.me/<number> is reported).
import { ES_CONSULT, ES_DOCTOR, ES_IV, langOf } from "@/lib/lang";
import { SITE } from "@/lib/site";

export const waHref = (text: string) => `${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export const WA = {
  hotelDoctor: "Hi! I'd like to check availability for a doctor at my hotel.",
  doctor: "Hi! I'd like to check availability for a doctor consultation.",
  iv: "Hi! I'd like to check availability for mobile IV therapy at my hotel.",
  pharmacy: "Hi! I need help with a pharmacy delivery in Cabo.",
  general: "Hi! I need help from CMC Pharmacy Cabo.",
} as const;

export const WA_ES = {
  hotelDoctor: "¡Hola! Quiero consultar la disponibilidad de un médico en mi hotel.",
  doctor: "¡Hola! Quiero consultar la disponibilidad de una consulta médica.",
  iv: "¡Hola! Quiero consultar la disponibilidad de suero a domicilio.",
  general: "¡Hola! Necesito ayuda de CMC Pharmacy Cabo.",
} as const;

/** First message for the floating WhatsApp button, according to the page the visitor is on. */
export function waTextFor(path: string): string {
  if (langOf(path) === "es") return path === ES_DOCTOR ? WA_ES.hotelDoctor : path === ES_CONSULT ? WA_ES.doctor : path.startsWith(ES_IV) ? WA_ES.iv : WA_ES.general;
  if (/^\/(hotel-doctor-cabo|how-to-book-a-doctor-at-your-hotel)/.test(path)) return WA.hotelDoctor;
  if (path === "/doctor-consultation") return WA.doctor;
  if (/^\/(iv-therapy|mobile-iv-therapy|group-iv-therapy)/.test(path)) return WA.iv;
  if (/^\/(shop|request|product|price-list|delivery-areas|pharmacy-delivery)/.test(path)) return WA.pharmacy;
  return WA.general;
}
