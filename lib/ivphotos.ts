// Photo of each IV drip. Client-safe. The owner's CMC-branded images (11 Dec 2026: square, with the CMC IV Therapy label
// and the drip's name on them, as he sent them), in public/images/iv/<page slug>.jpg. A photo is used as soon as its drip id is listed in READY; until then the card and the
// drip's page show the catalog illustration, and the pages say so.
import { ivPageOf } from "@/lib/ivpages";
import type { IvDrip } from "@/lib/ivtherapy";

// Hangover, Total Wellness and Beauty Glow (11 Dec 2026): made from the owner's B-Complex poster (same scene, CMC label and layout,
// recolored, with the drip's own name and icon) so the nine cards match until he sends his own.
const READY = new Set<string>(["hydration-boost", "hangover-recovery", "jet-lag-recovery", "athletic-performance", "b-complex-energy", "myers-cocktail-classic", "beauty-glow", "detox-and-reset", "nad-performance"]);

const ALT: Record<string, { en: string; es: string }> = {
  "hydration-boost": { en: "CMC Pharmacy Cabo Hydration Boost IV bag on a terrace, with El Arco and the sea behind", es: "Bolsa de suero Hydration Boost de CMC Pharmacy Cabo en una terraza, con El Arco y el mar al fondo" },
  "jet-lag-recovery": { en: "CMC Pharmacy Cabo Jet Lag Recovery IV bag next to a suitcase and passport, with El Arco behind", es: "Bolsa de suero Jet Lag Recovery de CMC Pharmacy Cabo junto a una maleta y un pasaporte, con El Arco al fondo" },
  "hangover-recovery": { en: "CMC Pharmacy Cabo Hangover Recovery IV bag on a terrace, with El Arco and the sea behind", es: "Bolsa de suero Hangover Recovery de CMC Pharmacy Cabo en una terraza, con El Arco y el mar al fondo" },
  "athletic-performance": { en: "CMC Pharmacy Cabo Muscle & Athletic Recovery IV bag with a towel and dumbbell, El Arco behind", es: "Bolsa de suero Muscle & Athletic Recovery de CMC Pharmacy Cabo con toalla y mancuerna, con El Arco al fondo" },
  "b-complex-energy": { en: "CMC Pharmacy Cabo B-Complex Energy IV bag on a sunny terrace in Los Cabos", es: "Bolsa de suero B-Complex Energy de CMC Pharmacy Cabo en una terraza soleada de Los Cabos" },
  "myers-cocktail-classic": { en: "CMC Pharmacy Cabo Total Wellness IV bag on a terrace, with El Arco and the sea behind", es: "Bolsa de suero Total Wellness de CMC Pharmacy Cabo en una terraza, con El Arco y el mar al fondo" },
  "beauty-glow": { en: "CMC Pharmacy Cabo Beauty Glow IV bag on a terrace, with El Arco and the sea behind", es: "Bolsa de suero Beauty Glow de CMC Pharmacy Cabo en una terraza, con El Arco y el mar al fondo" },
  "detox-and-reset": { en: "CMC Pharmacy Cabo Detox & Reset IV bag with a towel and infused water, El Arco behind", es: "Bolsa de suero Detox & Reset de CMC Pharmacy Cabo con toalla y agua con pepino, con El Arco al fondo" },
  "nad-performance": { en: "CMC Pharmacy Cabo NAD+ IV bag on a terrace, with El Arco and the sea behind", es: "Bolsa de suero NAD+ de CMC Pharmacy Cabo en una terraza, con El Arco y el mar al fondo" },
};

export const isPhoto = (id: string) => READY.has(id);
/** Is any drip still shown with an illustration? Then the page says so. */
export const hasIllustrations = (ids: string[]) => ids.some((id) => !isPhoto(id));

export function dripImage(d: Pick<IvDrip, "id" | "short" | "image">, es = false): { src: string; alt: string } {
  return isPhoto(d.id) && ALT[d.id]
    ? { src: `/images/iv/${ivPageOf(d.id)?.slug}.jpg`, alt: ALT[d.id][es ? "es" : "en"] }
    : { src: d.image, alt: es ? `Ilustración de ${d.short}` : `${d.short} illustration` };
}
