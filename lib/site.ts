/**
 * Public business data. Source of truth: docs/BUSINESS_MASTER_DATA.json (Prompt Maestro V3.1, 24 Nov 2026).
 * Only owner-confirmed facts belong here; anything pending lives in docs/PENDING_BUSINESS_DATA.md.
 */
export const SITE = {
  name: "CMC Pharmacy Cabo",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.cmcpharmacycabo.com").replace(/\/$/, ""),
  /** Main line for pharmacies and clinics, calls and WhatsApp (owner, 26 Dec 2026). */
  phone: "+52 624 318 6477",
  tel: "tel:+526243186477",
  whatsapp: "https://wa.me/5216243186477",
  whatsappDisplay: "+52 624 318 6477",
  /** Emergencies and complaints: the same line on every site of the group (owner, 26 Dec 2026). It is the line with the bot. */
  helpPhone: "+52 624 226 1023",
  helpTel: "tel:+526242261023",
  street: "Francisco I. Madero S/N, between Vicente Guerrero and Miguel Hidalgo, Centro",
  locality: "Cabo San Lucas",
  region: "Baja California Sur",
  postalCode: "23450",
  country: "MX",
  logo: "/apple-icon",
  /** Delivery hours confirmed by the owner. Do not advertise 24/7 or immediate availability. */
  deliveryHours: { opens: "08:00", closes: "23:30", label: "8:00 am – 11:30 pm, every day" },
  /** Free delivery threshold in USD (owner V5, 26 Nov 2026). Smaller orders: fee confirmed with the total. */
  freeDeliveryFrom: 99,
  tagline: "Pharmacy Delivery & English-Speaking Doctors in Los Cabos",
  /** Brand slogan (owner request, 14 Dec 2026). Shown as a line, never in titles: the tagline above stays in <title>. */
  slogan: { en: "Your pharmacy in Cabo, wherever you stay.", es: "Tu farmacia en Cabo, dondequiera que te hospedes." },
  description:
    "Pharmacy delivery in Cabo San Lucas & San José del Cabo, every day 8 am–11:30 pm. English-speaking pharmacists, prescription and OTC medicine to your hotel or villa, and doctor visits.",
  /** Google rating is not verified for this brand; keep null until the owner confirms the profile and figures. */
  rating: null as null | { value: number; count: number },
  /** CMC is the delivery & concierge service of RMC Pharmacy, which runs the stores in /locations. */
  parent: "RMC Pharmacy",
};

/**
 * What we say about prescriptions (owner, 28 Dec 2026). Never say that only antibiotics and controlled medicines need one:
 * Mexican law (Ley General de Salud, art. 226) also requires it for fraction IV medicines. Details: /prescription-requirements.
 */
export const RX_NOTE = {
  en: "Some medicines need a prescription. We'll confirm on WhatsApp whether yours does.",
  es: "Algunos medicamentos requieren receta médica. Te confirmamos por WhatsApp si el tuyo la necesita.",
};

/** International insurance policy (master data §2.1). Copy approved by the owner; never promise coverage. */
export const INSURANCE = {
  title: "International Health & Travel Insurance Accepted — Subject to Verification",
  body: "We accept international health and travel insurance from the United States and Canada, subject to policy verification and coverage confirmation. Contact our team to verify your eligibility and payment arrangements before receiving medical services.",
  cta: "Verify My Insurance",
  /** Generic first message: no symptoms, policy numbers or documents in the URL. */
  href: `https://wa.me/5216243186477?text=${encodeURIComponent("Hi! I'd like to verify my international insurance before a medical service.")}`,
};

/** Main navigation (V4 §5.1): Pharmacy, Doctors, IV Therapy, More services, Insurance. */
export const NAV = [
  { href: "/shop", label: "Pharmacy" },
  { href: "/doctor-consultation", label: "Doctors" },
  { href: "/iv-therapy", label: "IV Therapy" },
];
/** Spanish pages (/es…): the same menu, to the Spanish version of each service when there is one. */
export const NAV_ES = [
  { href: "/shop", label: "Farmacia" },
  { href: "/es/consulta-medica", label: "Médicos" },
  { href: "/es/sueros-a-domicilio", label: "Sueros" },
];
export const MORE_SERVICES_ES: { title: string; links: [string, string][] }[] = [
  { title: "Atención médica", links: [["/es/medico-a-domicilio", "Médico a domicilio"], ["/es/consulta-medica", "Consulta médica y video"], ["/es/sueros-a-domicilio", "Sueros a domicilio"], ["/lab-tests-imaging", "Laboratorio e imagen (inglés)"]] },
  { title: "Farmacia", links: [["/es", "Farmacia a domicilio"], ["/price-list", "Lista de precios (inglés)"], ["/delivery-areas", "Hoteles y zonas (inglés)"], ["/locations", "Nuestras 5 farmacias (inglés)"]] },
  { title: "Ayuda", links: [["/international-insurance", "Seguro internacional (inglés)"], ["/about-us-pharmacy-delivery", "Quiénes somos (inglés)"], ["/contact-us", "Contacto (inglés)"], ["/", "English"]] },
];
export const MORE_SERVICES: { title: string; links: [string, string][] }[] = [
  { title: "Medical care", links: [["/hotel-doctor-cabo", "Doctor at your hotel"], ["/lab-tests-imaging", "Lab tests, X-ray & ultrasound"], ["/aesthetic-medicine", "Aesthetic medicine"], ["/prescription-requirements", "Prescriptions in Mexico"]] },
  { title: "Pharmacy", links: [["/pharmacy-delivery-cabo-san-lucas", "Pharmacy delivery"], ["/price-list", "Price list"], ["/delivery-areas", "Hotels & delivery areas"], ["/locations", "Our 5 pharmacies"], ["/for-concierges", "For hotels & concierges"]] },
  { title: "Help", links: [["/about-us-pharmacy-delivery", "About us"], ["/faq", "FAQ"], ["/blog", "Travel health guides"], ["/contact-us", "Contact"], ["/es", "Español"]] },
];

export const abs = (path: string) => `${SITE.url}${path === "/" ? "" : path}`;
