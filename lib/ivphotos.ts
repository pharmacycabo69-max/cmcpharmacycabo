// Photo of each IV drip. Client-safe. The editorial photos are 4:3, with no text or labels on them, in
// public/images/iv/<page slug>.jpg. A photo is used as soon as its drip id is listed in READY; until then the card and the
// drip's page show the catalog illustration, and the pages say so.
import { ivPageOf } from "@/lib/ivpages";
import type { IvDrip } from "@/lib/ivtherapy";

const READY = new Set<string>([]);

const ALT: Record<string, { en: string; es: string }> = {
  "hydration-boost": { en: "IV kit set out for a hotel visit, with the Los Cabos sea behind", es: "Kit de suero preparado para una visita a hotel, con el mar de Los Cabos al fondo" },
  "jet-lag-recovery": { en: "Open suitcase in a Los Cabos hotel suite, just after arriving", es: "Maleta recién abierta en una suite de hotel en Los Cabos" },
  "hangover-recovery": { en: "Villa terrace in Los Cabos on a quiet morning", es: "Terraza de una villa en Los Cabos en una mañana tranquila" },
  "athletic-performance": { en: "Golf and running gear by the sea in Los Cabos after a morning out", es: "Equipo de golf y tenis junto al mar en Los Cabos, después de la actividad" },
  "b-complex-energy": { en: "Sunny corner of a Los Cabos villa in the morning", es: "Rincón soleado de una villa en Los Cabos por la mañana" },
  "myers-cocktail-classic": { en: "Calm IV session at a villa in Los Cabos", es: "Sesión de suero tranquila en una villa en Los Cabos" },
  "beauty-glow": { en: "Dressing table in soft daylight in a Los Cabos suite", es: "Tocador con luz suave en una suite en Los Cabos" },
  "detox-and-reset": { en: "Shaded garden patio in Los Cabos", es: "Patio con jardín y sombra en Los Cabos" },
  "nad-performance": { en: "Plain clinical tray with IV supplies in daylight", es: "Charola clínica con material de suero, con luz natural" },
};

export const isPhoto = (id: string) => READY.has(id);
/** Is any drip still shown with an illustration? Then the page says so. */
export const hasIllustrations = (ids: string[]) => ids.some((id) => !isPhoto(id));

export function dripImage(d: Pick<IvDrip, "id" | "short" | "image">, es = false): { src: string; alt: string } {
  return isPhoto(d.id) && ALT[d.id]
    ? { src: `/images/iv/${ivPageOf(d.id)?.slug}.jpg`, alt: ALT[d.id][es ? "es" : "en"] }
    : { src: d.image, alt: es ? `Ilustración de ${d.short}` : `${d.short} illustration` };
}
