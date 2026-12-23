// IV therapy menu, FAQ and booking settings. Single source of truth: the page, the booking wizard and
// /api/iv-therapy/checkout (which re-reads prices server-side) all use this file.
export type IvDrip = {
  id: string; name: string; /** Short name for buttons. */ short: string; category: string; tagline: string; priceUsd: number; from: boolean;
  duration: string; includes: string; benefits: string[]; image: string; alt: string;
};

const IV_MENU: Omit<IvDrip, "short">[] = [
  {
    "id": "hydration-boost",
    "name": "Hydration Boost",
    "category": "Recovery",
    "tagline": "For sun, sweat, and Cabo summer days.",
    "priceUsd": 199,
    "from": false,
    "duration": "30–45 min",
    "includes": "Saline + electrolytes + magnesium + B-complex",
    "benefits": [
      "Rapid rehydration vs. drinking water alone",
      "Replenishes electrolytes lost to sun",
      "Eases dehydration headaches",
      "Perfect day-of arrival relief"
    ],
    "image": "/wp-content/uploads/2026/05/Gemini_Generated_Image_p22mucp22mucp22m-2-768x768.jpeg",
    "alt": "Hydration Boost IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "hangover-recovery",
    "name": "Hangover Recovery",
    "category": "Recovery",
    "tagline": "After a long night in Cabo. Back on your feet.",
    "priceUsd": 279,
    "from": false,
    "duration": "45–60 min",
    "includes": "Saline + magnesium + B-complex + B6 + anti-nausea + anti-inflammatory",
    "benefits": [
      "Relieves headache and nausea",
      "Replenishes electrolytes and fluids",
      "Reduces post-alcohol inflammation"
    ],
    "image": "/wp-content/uploads/2026/05/Gemini_Generated_Image_uz2c58uz2c58uz2c-768x768.jpeg",
    "alt": "Hangover Recovery IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "myers-cocktail-classic",
    "name": "Myers Cocktail Classic",
    "category": "Wellness",
    "tagline": "The original IV wellness formula. Used since the 1970s.",
    "priceUsd": 249,
    "from": false,
    "duration": "45–60 min",
    "includes": "Vitamin C + B-complex + B12 + magnesium + calcium",
    "benefits": [
      "Broad-spectrum wellness support",
      "May help with fatigue and stress",
      "Supports immune and cardiovascular function",
      "Ideal monthly maintenance drip"
    ],
    "image": "/wp-content/uploads/2026/05/Gemini_Generated_Image_gxbb5gxbb5gxbb5g-768x768.jpeg",
    "alt": "Myers Cocktail Classic IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "immune-boost",
    "name": "Immune Boost",
    "category": "Immunity",
    "tagline": "When you feel something coming on.",
    "priceUsd": 279,
    "from": false,
    "duration": "60–90 min",
    "includes": "High-dose Vitamin C + glutathione + zinc + B-complex",
    "benefits": [
      "Reinforces immune response",
      "May help shorten cold and flu duration",
      "Supports recovery after illness",
      "Recommended before long-haul flights"
    ],
    "image": "/wp-content/uploads/2026/05/cmc-iv-drip-immune-coral-1-768x768.png",
    "alt": "Immune Boost IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "beauty-glow",
    "name": "Beauty Glow",
    "category": "Beauty",
    "tagline": "Skin luminosity from the inside out.",
    "priceUsd": 299,
    "from": false,
    "duration": "45–60 min",
    "includes": "Glutathione + Vitamin C + biotin",
    "benefits": [
      "Powerful antioxidant action",
      "Supports collagen production",
      "Brightens skin and evens tone",
      "Ideal before weddings, photoshoots, events"
    ],
    "image": "/wp-content/uploads/2026/05/Gemini_Generated_Image_3a11yd3a11yd3a11-768x768.jpeg",
    "alt": "Beauty Glow IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "nad-performance",
    "name": "NAD+ Performance",
    "category": "Longevity",
    "tagline": "Mitochondrial energy. Mental clarity. Healthy aging.",
    "priceUsd": 549,
    "from": true,
    "duration": "90–150 min",
    "includes": "NAD+ (Nicotinamide Adenine Dinucleotide)",
    "benefits": [
      "Supports mitochondrial energy production",
      "May enhance cognitive clarity and focus",
      "Backed by longevity research",
      "500mg and 1000mg doses also available"
    ],
    "image": "/wp-content/uploads/2026/05/Gemini_Generated_Image_qmjv9gqmjv9gqmjv-768x768.jpeg",
    "alt": "NAD+ Performance IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "b-complex-energy",
    "name": "B-Complex Energy",
    "category": "Energy",
    "tagline": "Sustained energy without the caffeine crash.",
    "priceUsd": 229,
    "from": false,
    "duration": "45–60 min",
    "includes": "B-complex + B12 + amino acids + magnesium",
    "benefits": [
      "Supports natural energy metabolism",
      "May reduce mental fatigue",
      "Helpful for busy travel itineraries",
      "Add a B12 booster for extra kick"
    ],
    "image": "/wp-content/uploads/2026/05/cmc-iv-drip-bcomplex-green-1-768x768.png",
    "alt": "B-Complex Energy IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "athletic-performance",
    "name": "Athletic Performance",
    "category": "Recovery",
    "tagline": "Train hard, recover faster.",
    "priceUsd": 279,
    "from": false,
    "duration": "60–90 min",
    "includes": "Vitamin C + glutathione + B-complex + calcium + zinc + B6",
    "benefits": [
      "Supports muscle recovery",
      "May reduce post-workout fatigue",
      "Replenishes electrolytes lost to training",
      "Ideal for golfers, cyclists, surfers"
    ],
    "image": "/wp-content/uploads/2026/05/cmc-iv-drip-athletic-orange-1-768x768.png",
    "alt": "Athletic Performance IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "jet-lag-recovery",
    "name": "Jet Lag Recovery",
    "category": "Recovery",
    "tagline": "Hit the ground running after a long flight.",
    "priceUsd": 249,
    "from": false,
    "duration": "45–60 min",
    "includes": "Saline + B-complex + magnesium + B12 + amino acids",
    "benefits": [
      "Combats dehydration from flying",
      "Supports circadian rhythm reset",
      "Restores energy on day-of-arrival",
      "Available concierge to your hotel"
    ],
    "image": "/wp-content/uploads/2026/05/cmc-iv-drip-jetlag-lavender-1-768x768.png",
    "alt": "Jet Lag Recovery IV drip delivered in Cabo San Lucas"
  },
  {
    "id": "detox-and-reset",
    "name": "Detox & Reset",
    "category": "Longevity",
    "tagline": "Post-indulgence reset. Glutathione the heavyweight antioxidant.",
    "priceUsd": 299,
    "from": false,
    "duration": "60–90 min",
    "includes": "Glutathione + Vitamin C + B-complex + magnesium + N-Acetyl Cysteine",
    "benefits": [
      "Supports liver detoxification pathways",
      "Powerful antioxidant blend",
      "Helpful after long weekends or rich meals",
      "Pair with Hydration Boost for full reset"
    ],
    "image": "/wp-content/uploads/2026/05/cmc-iv-drip-detox-mint-1-768x768.png",
    "alt": "Detox & Reset IV drip delivered in Cabo San Lucas"
  }
];

/**
 * Owner-confirmed pricing (24 Nov 2026; RMC repo docs/decisions.md D13–D17), USD with taxes included.
 * Mobile (hotel/villa/home) prices are what this page books and the checkout charges:
 *   IV therapy $159 · Total Wellness IV (Myers) $189 · NAD+ $279.
 * In-clinic and group prices are shown as information and booked through WhatsApp (IV_PRICE_NOTES).
 * Special infusions (high-dose vitamin C, iron, custom) need medical and price validation before they are sold,
 * so they are kept here but not offered. The checkout re-reads this list server-side.
 */
const PRICE_IV = 159;
const PRICE_NAD = 279;
const PRICE_MULTIVITAMIN = 189;
const MULTIVITAMIN_IDS = new Set(["myers-cocktail-classic"]);
/** Commercial name set by the owner: the $189 drip is sold as "Total Wellness IV" (the same Myers cocktail as before). */
const NAMES: Record<string, string> = {
  "myers-cocktail-classic": "Total Wellness IV (Myers)",
  "athletic-performance": "Muscle & Athletic Recovery IV (Athletic Performance)", // owner, 2026-12-10: same drip, id and price
};
const SHORT: Record<string, string> = { "myers-cocktail-classic": "Total Wellness (Myers)", "athletic-performance": "Muscle & Athletic Recovery", "nad-performance": "NAD+" };
export const IV_PRICE_NOTES = {
  inClinic: "In clinic: IV therapy $129, Total Wellness IV $154, NAD+ $279.",
  // Owner, 2026-12-07: groups of 3+ at $139 per person (published), booked on WhatsApp
  groups: "Groups of 3 or more: $139 per person, booked on WhatsApp.",
};
/** Same group rule, for the calculators: from 3 people, per person, confirmed on WhatsApp before any payment. */
export const IV_GROUP = { min: 3, perPerson: 139, max: 20 } as const;
/** People one online booking can pay for (each at the list price). */
export const IV_ONLINE_PEOPLE = 2;
const PENDING_VALIDATION = new Set(["immune-boost"]); // high-dose vitamin C
/** Descriptive taglines (master data §4.1: no detox/immunity/cure or results claims without clinical evidence). */
const TAGLINES: Record<string, string> = {
  "hydration-boost": "Hot days, beach or fishing: fluids and electrolytes.",
  "hangover-recovery": "After a night out: fluids and vitamins; medication only if our medical team indicates it.",
  "myers-cocktail-classic": "The Myers' cocktail: our multivitamin drip.",
  "beauty-glow": "Our glutathione drip, with vitamin C and biotin.",
  "nad-performance": "NAD+ infusion with hydration.",
  "b-complex-energy": "B12 and B-complex, with amino acids.",
  "athletic-performance": "After golf, surfing or a workout: vitamins, minerals and glutathione.",
  "jet-lag-recovery": "After a long flight: fluids, B vitamins and magnesium.",
  "detox-and-reset": "Glutathione with N-acetyl cysteine (NAC).",
};
export const IV_DRIPS: IvDrip[] = IV_MENU.filter((d) => !PENDING_VALIDATION.has(d.id)).map((d) => ({
  ...d,
  name: NAMES[d.id] ?? d.name,
  short: SHORT[d.id] ?? NAMES[d.id] ?? d.name,
  priceUsd: d.id === "nad-performance" ? PRICE_NAD : MULTIVITAMIN_IDS.has(d.id) ? PRICE_MULTIVITAMIN : PRICE_IV,
  from: false,
  category: d.category === "Longevity" || d.category === "Immunity" ? "Wellness" : d.category,
  tagline: TAGLINES[d.id] ?? d.tagline,
  benefits: [
    "Medical assessment before the session",
    "Session length confirmed by the nurse",
    "Administered and monitored by a licensed nurse",
    "At your hotel, villa or home, or in clinic, by appointment",
  ],
}));

/** The published group rate is for the standard drips; Total Wellness IV and NAD+ are quoted for groups. */
export const groupQuoted = (d: Pick<IvDrip, "priceUsd">) => d.priceUsd !== PRICE_IV;

/** Spanish catalog texts: what is in each drip, never a result. */
const ES_TEXT: Record<string, { tagline: string; includes: string }> = {
  "hydration-boost": { tagline: "Días de calor, playa o pesca: líquidos y electrolitos.", includes: "Solución salina, electrolitos, magnesio y complejo B" },
  "hangover-recovery": { tagline: "Después de una noche larga: líquidos y vitaminas; medicamento solo si nuestro equipo médico lo indica.", includes: "Solución salina, magnesio, complejo B, B6, medicamento para la náusea y antiinflamatorio" },
  "myers-cocktail-classic": { tagline: "El cóctel de Myers: nuestro suero multivitamínico.", includes: "Vitamina C, complejo B, B12, magnesio y calcio" },
  "beauty-glow": { tagline: "Nuestro suero de glutatión, con vitamina C y biotina.", includes: "Glutatión, vitamina C y biotina" },
  "nad-performance": { tagline: "Infusión de NAD+ con hidratación.", includes: "NAD+ (nicotinamida adenina dinucleótido)" },
  "b-complex-energy": { tagline: "Vitamina B12 y complejo B, con aminoácidos.", includes: "Complejo B, B12, aminoácidos y magnesio" },
  "athletic-performance": { tagline: "Después del golf, el surf o entrenar: vitaminas, minerales y glutatión.", includes: "Vitamina C, glutatión, complejo B, calcio, zinc y B6" },
  "jet-lag-recovery": { tagline: "Después de un vuelo largo: líquidos, vitaminas B y magnesio.", includes: "Solución salina, complejo B, magnesio, B12 y aminoácidos" },
  "detox-and-reset": { tagline: "Glutatión con N-acetilcisteína (NAC).", includes: "Glutatión, vitamina C, complejo B, magnesio y N-acetilcisteína" },
};
export const IV_DRIPS_ES: IvDrip[] = IV_DRIPS.map((d) => ({ ...d, ...ES_TEXT[d.id] }));

export const getDrip = (id: string) => IV_DRIPS.find((d) => d.id === id);

/** In-clinic prices (owner-confirmed, same list as IV_PRICE_NOTES.inClinic): IV $129, Multivitamin $154, NAD+ $279. */
const CLINIC_PRICE = { iv: 129, multivitamin: 154, nad: 279 };
export type IvModality = "mobile" | "clinic";
export const isIvModality = (m: string): m is IvModality => m === "mobile" || m === "clinic";
/** Price in USD for a drip at the client's location ("mobile", the catalog price) or in clinic. */
export function ivPrice(d: Pick<IvDrip, "id" | "priceUsd">, mod: IvModality): number {
  if (mod === "mobile") return d.priceUsd;
  return d.id === "nad-performance" ? CLINIC_PRICE.nad : MULTIVITAMIN_IDS.has(d.id) ? CLINIC_PRICE.multivitamin : CLINIC_PRICE.iv;
}

/** Booking questions shown on /iv-therapy before the clinical ones. */
export const IV_BOOKING_FAQ: { q: string; a: string }[] = [
  { q: "Can I get an IV drip at my hotel in Cabo?", a: `Yes. A licensed nurse brings the IV drip to your hotel, villa or home in Cabo San Lucas, San José del Cabo or the Tourist Corridor. IV hydration is a standard IV: $${PRICE_IV} USD per person, taxes included. A medical assessment comes first, and our team decides if the drip is suitable for you.` },
  { q: "Is an IV drip the same as IV fluids or an IV infusion?", a: "People use all three names for fluids given slowly through a vein. What changes is what the bag contains: Hydration Boost is saline with electrolytes, magnesium and B-complex, Total Wellness IV is our multivitamin drip, and the NAD+ infusion contains NAD+. Each drip's page lists its ingredients." },
  { q: "What hours is mobile IV therapy available?", a: "You can book online at any time of day. Sessions are by appointment and start between 9 AM and 9 PM, Los Cabos time; we confirm the nurse and the exact time with you on WhatsApp." },
  { q: "Can you come to my resort in San José del Cabo?", a: "Yes. The nurse goes to hotels, villas and homes in San José del Cabo, at the same price as in Cabo San Lucas. After you book, we confirm on WhatsApp the nurse, the exact time and how to enter your property. We don't have a clinic in San José: in-clinic IV therapy is in Cabo San Lucas." },
  { q: "How much is IV therapy for a group?", a: `For 1 or 2 people, each person pays the price of the drip, by card when you book. Groups of ${IV_GROUP.min} or more pay $${IV_GROUP.perPerson} per person (USD, taxes included): nothing is paid when you ask, and we confirm nurses, time and access on WhatsApp first. Ask us about NAD+ and Total Wellness IV for your group.` },
  { q: "Can our group choose different drips?", a: `Yes. Two people can choose two different drips in the same online booking. For ${IV_GROUP.min} or more, mark how many of each drip you want in the catalog and send it on WhatsApp: we confirm the total before anyone pays.` },
  { q: "What if my hotel denies access to the nurse?", a: "Tell us as soon as you know. Each property sets its own rules; you can have your drip in clinic in Cabo San Lucas instead. If we cannot attend you, we refund 100%." },
  { q: "What should I arrange with the hotel?", a: "Ask reception or your concierge if a visiting nurse can come in and what they need to register the visit. If they need the nurse's name, tell us when you book. At a villa, send us the location pin, the gate instructions and who will meet the nurse." },
];

export const IV_FAQ: { q: string; a: string }[] = [
  {
    "q": "Is IV therapy safe?",
    "a": "Infusions are given by licensed nursing staff with pharmaceutical-grade supplies and single-use sterile equipment, after a medical assessment. Our medical team decides whether a drip is right for you."
  },
  {
    "q": "Do I need a prescription or prior consultation?",
    "a": "No prescription is required. Before your session our medical team reviews your health history and checks for contraindications."
  },
  {
    "q": "How often should I do an IV session?",
    "a": "It depends on your clinical evaluation. Our medical team will tell you whether a session is appropriate for you."
  },
  {
    "q": "Does it hurt?",
    "a": "The IV placement feels similar to a standard blood draw — a brief initial pinch. After that, the infusion itself is painless. Most clients relax, listen to music, or rest while the drip runs."
  },
  {
    "q": "Who should not do IV therapy?",
    "a": "Some conditions require caution or medical supervision: pregnancy and breastfeeding, advanced kidney or heart disease, known component allergies, hemochromatosis, and G6PD deficiency. Our medical team screens for these during your consultation."
  },
  {
    "q": "Can you come to my hotel or villa?",
    "a": "Yes. We offer concierge delivery across Cabo San Lucas, San José del Cabo, and the Tourist Corridor. We confirm the appointment time with you after a short medical assessment. Book online (choose your area and your hotel, villa or home) or message us on WhatsApp."
  },
  {
    "q": "How do I pay?",
    "a": "At your hotel, villa or home: you pay the full price by card (Stripe) when you book online, plus an optional tip. Our team then confirms the exact time on WhatsApp; if we cannot attend you, we refund 100%. In clinic: you also pay the full price by card when you book (no tip), and we confirm the time and the clinic address on WhatsApp. Receipts are available for travel insurance claims (reimbursement depends on your insurer)."
  },
  {
    "q": "What if I have a reaction during the drip?",
    "a": "Tell your nurse right away: the nurse monitors you and can stop the infusion at any time. For your first IV, you can choose an in-clinic session, where you are monitored on site."
  }
];

export const IV = {
  whatsapp: "5216242261023", // IV therapy / nursing team number
  phoneDisplay: "+52 (624) 226 1023",
  timezone: "America/Mazatlan", // Cabo time
  hours: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], // first-visit start hours (9 AM – 9 PM)
  maxDays: 90,
  payShare: 1, // owner 2026-12-07: full price at booking, 100% refund if we cannot attend
};
