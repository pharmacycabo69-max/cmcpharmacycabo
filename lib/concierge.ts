// CMC Concierge (design B V3): a navigation guide, not a chatbot and not medical advice. Everything runs in the browser:
// what the visitor types is matched against a few keywords to open the right service and is then discarded. It is never
// stored, sent to a server or sent to analytics. The one exception is a product name the visitor asks for: it can open our
// own catalog search (/search?q=), exactly like the search box; analytics strips the query (components/Analytics.tsx).
// Medical questions never reach the search. Answers use only published, configured facts.
import { ES_CONSULT, ES_DOCTOR, ES_IV } from "@/lib/lang";
import { IV_GROUP } from "@/lib/ivtherapy";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";
import { ZONES, type PlaceId, type ZoneId } from "@/lib/booking";
import { HOTEL_NAME, HOTEL_ZONE } from "@/lib/hotels";
import { EXTRA_PLACES } from "@/lib/places";
import { PHARMACY_PROMO, promoActive } from "@/lib/promo";

/** A place from our own lists (hotel pages, lib/places) recognised in what the visitor typed. */
export type Found = { name: string; zone: ZoneId | ""; slug?: string; place: PlaceId; regional: boolean };

export type Intent = "start" | "promo" | "stores" | "place" | "pharm" | "search" | "photo" | "doctor" | "video" | "iv" | "group" | "hotel" | "hours" | "rx" | "book" | "insurance" | "lab" | "medical" | "emergency" | "help";
type L = "en" | "es";
const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** What the page the visitor is on suggests. */
export function intentFromPath(path: string): Intent {
  if (/^\/(group-iv-therapy)/.test(path)) return "group";
  if (/^\/(iv-therapy|mobile-iv-therapy|es\/sueros-a-domicilio)/.test(path)) return "iv";
  if (/^\/(hotel-doctor-cabo|doctor-consultation|how-to-book-a-doctor|es\/(medico-a-domicilio|consulta-medica))/.test(path)) return "doctor";
  if (/^\/(shop|product|product-category|request|price-list|search|pharmacy-delivery|delivery-areas)/.test(path) || path === "/es") return "pharm";
  if (/^\/international-insurance/.test(path)) return "insurance";
  if (/^\/lab-tests-imaging/.test(path)) return "lab";
  return "start";
}

const norm = (q: string) => q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * Keyword routing for the text box. Medical questions are never answered: they go to a physician (or 911).
 * Returns the intent and, for groups, the number of people mentioned (3–20).
 */
/** Words around a product name that are not the product ("do you have", "necesito"…). */
const FILLER = /\b(do you have|have you got|looking for|por favor|me pueden|i need|i want|need|want|buy|get|any|some|please|pls|tienen|tienes|hay|necesito|quiero|busco|comprar|venden|traer|the|a|an|el|la|los|las|un|una|de|del|for|para|no|not|can|cant|can.t|find|encuentro|nada|nothing|something|algo|what|que|how|como|where|donde|is|are|you|tu|usted|do|does|i|me|my|mi|it|this|esto|eso|with|con|and|y|or|o|to|in|en|on|hi|hello|hey|hola|ok|okay|thanks|gracias|yes|si)\b/g;
/** The product the visitor asks for, for our catalog search ("" when there is none). */
export function productTerm(q: string): string {
  const t = norm(q).replace(/[?¿!¡.,;:]/g, " ").replace(FILLER, " ").replace(/\b(pharmacy|farmacia|deliver\w*|entrega|domicilio|order|pedido|product\w*|medicine|medicina|medicamento)s?\b/g, " ").replace(/\s+/g, " ").trim();
  return t.length >= 3 && t.length <= 40 && /[a-z]/.test(t) ? t : "";
}

const GENERIC = new Set(["pharmacy", "near", "delivery", "the", "los", "cabo", "cabos", "san", "lucas", "jose", "del", "resort", "resorts", "hotel", "beach", "golf", "spa", "collection", "auberge", "and", "bay", "an", "by", "al"]);
const words = (s: string) => norm(s).replace(/&/g, " ").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
const tokens = (s: string) => words(s).filter((w) => w.length >= 3 && !GENERIC.has(w));
/** Short ways guests name a hotel that the token rule misses. */
const ALIAS: Record<string, string[]> = { "pharmacy-near-me-cabo-hotel": ["me cabo", "me by melia"], "pharmacy-near-one-only-palmilla-cabo": ["one only", "palmilla resort"], "pharmacy-near-the-cape-hotel-cabo-san-lucas-delivery": ["the cape"] };
const PAGES = Object.entries(HOTEL_NAME).map(([slug, name]) => ({ slug, name, zone: HOTEL_ZONE[slug] ?? "", t: tokens(name) }));

/**
 * The hotel, villa area or destination the visitor names, from our own lists only. "ambiguous" when the words fit
 * several hotels (e.g. "Pueblo Bonito"): the guide then offers the hotel finder instead of guessing.
 */
export function findPlace(q: string): Found | "ambiguous" | null {
  const w = new Set(words(q));
  const flat = ` ${[...words(q)].join(" ")} `;
  const score = (p: (typeof PAGES)[number]) => {
    if ((ALIAS[p.slug] ?? []).some((a) => flat.includes(` ${words(a).join(" ")} `))) return 9;
    const hit = p.t.filter((x) => w.has(x)).length;
    // the first distinctive word plus a second one, or a single distinctive word long enough to be a name
    return w.has(p.t[0]) && (hit >= 2 || p.t.length === 1 || p.t[0].length >= 5) ? hit : 0;
  };
  const ranked = PAGES.map((p) => ({ p, s: score(p) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  if (ranked.length > 1 && ranked[0].s === ranked[1].s) return "ambiguous";
  if (ranked.length) { const p = ranked[0].p; return { name: p.name, zone: p.zone, slug: p.slug, place: "hotel", regional: false }; }
  const extra = EXTRA_PLACES.map((p) => ({ p, core: words(p.name.split(/,| \(/)[0]).join(" ").replace(/ (condos|villas)$/, "") }))
    .filter((x) => x.core.length >= 4 && flat.includes(` ${x.core} `)).sort((a, b) => b.core.length - a.core.length)[0];
  return extra ? { name: extra.p.name, zone: extra.p.zone, place: extra.p.place, regional: extra.p.kind === "regional" } : null;
}

export function route(q: string): { intent: Intent; people: number; term: string; found: Found | null } {
  const r = routeIntent(q);
  // A place we know, asked together with a service word or alone ("Nobu", "do you deliver to Pedregal?"): answer about it
  const f = r.intent === "emergency" || r.intent === "medical" || r.intent === "group" ? null : findPlace(q);
  const open = ["hotel", "pharm", "help", "search", "hours", "book", "start"].includes(r.intent);
  if (f === "ambiguous" && open) return { ...r, intent: "hotel", term: "", found: null };
  if (f && f !== "ambiguous" && open) return { ...r, intent: "place", term: "", found: f };
  return { ...r, term: r.intent === "pharm" || r.intent === "search" ? productTerm(q) : "", found: null };
}

/** Answer about a recognised place: zone and what we can do there; regional destinations are not promised. */
export function placeMessage(f: Found, l: L): string {
  const es = l === "es";
  const z = ZONES.find((x) => x.id === f.zone);
  if (f.regional) return es ? `${f.name} está fuera de nuestra zona habitual de entrega. Escríbenos por WhatsApp y te decimos qué podemos coordinar.` : `${f.name} is outside our usual delivery area. Message us on WhatsApp and we'll tell you what we can arrange.`;
  return es
    ? `Sí, entregamos en ${f.name}${z ? ` (${z.es})` : ""}, todos los días de 8 am a 11:30 pm. El punto de entrega depende de las reglas del lugar (lobby, recepción o caseta). Guárdalo y lo usamos para farmacia, sueros y médico.`
    : `Yes, we deliver to ${f.name}${z ? ` (${z.label})` : ""}, every day 8 am – 11:30 pm. The hand-over point depends on the property's rules (lobby, front desk or gate). Save it and we use it for pharmacy, IV and doctor bookings.`;
}

function routeIntent(q: string): { intent: Intent; people: number } {
  const s = norm(q);
  const n = Number(s.match(/\b([3-9]|1\d|20)\b/)?.[1] ?? 0);
  const people = Math.min(IV_GROUP.max, Math.max(IV_GROUP.min, n || IV_GROUP.min));
  const is = (re: RegExp) => re.test(s);
  if (is(/^(hi|hello|hey|hola|buenas|buenos dias|good (morning|afternoon|evening)|thanks|thank you|gracias|ok|okay)\W*$/)) return { intent: "start", people };
  if (is(/descuento|discount|promo|coupon|cupon|offer|oferta|sale\b|rebaja/)) return { intent: "promo", people };
  if (is(/sucursal|branch|stores?\b|tiendas?\b|location|\brmc\b|ocean|celeste|embarcadero|gali|mercado marina|walk.?in/)) return { intent: "stores", people };
  if (is(/emergenc|urgenc|911|chest pain|dolor de pecho|can.?t breathe|no puedo respirar|unconscious|inconsciente|bleeding|sangrado|overdose|sobredosis/)) return { intent: "emergency", people };
  if (is(/dos(e|is|age|ing)|symptom|sintoma|diagnos|pain|dolor|fever|fiebre|rash|infecci|which (medicine|pill)|que (medicina|pastilla)|interac|pregnan|embaraz|side effect|efecto secundario/)) return { intent: "medical", people };
  if (is(/group|grupo|friends|amigos|wedding|boda|bachelor|despedida/) || (n >= 3 && is(/iv|drip|suero|people|personas/))) return { intent: "group", people };
  if (is(/video|telemed|online doctor|en linea/)) return { intent: "video", people };
  if (is(/doctor|doc\b|medic[oa]|physician|consulta|house call|clinic|clinica/)) return { intent: "doctor", people };
  if (is(/\biv\b|drip|suero|hydrat|hidrat|\bnad\b|hangover|cruda|resaca|jet ?lag|vitamin/)) return { intent: "iv", people };
  if (is(/photo|foto|picture|imagen|box|caja/)) return { intent: "photo", people };
  if (is(/prescri|receta|rx\b|antibiotic|antibiotico|controlled|controlad/)) return { intent: "rx", people };
  if (is(/\bopen\b|abiert|hours|horario|where are you|donde estan|located|ubicacion|address|direccion|what time|a que hora|close|cierran|24 ?h|how long|cuanto tarda|tiempo de entrega|when.*deliver/)) return { intent: "hours", people };
  if (is(/\bbook\b|reserv|appointment|\bcita\b|agendar|request|solicit|pay|pagar/)) return { intent: "book", people };
  if (is(/insur|seguro|poliza|policy/)) return { intent: "insurance", people };
  if (is(/lab|x-?ray|rayos|ultras|blood|sangre|analisis/)) return { intent: "lab", people };
  if (is(/hotel|villa|resort|airbnb|room|habitacion|lobby|recepcion/)) return { intent: "hotel", people };
  if (is(/pharm|farmac|deliver|entrega|domicilio|order|pedido|sunscreen|bloqueador|medicine|medicina|product|producto|store|tienda|sucursal|open|abiert/)) return { intent: "pharm", people };
  if (productTerm(q)) return { intent: "search", people };
  return { intent: "help", people };
}

export function message(intent: Intent, l: L, people: number = IV_GROUP.min): string {
  const t = (en: string, es: string) => (l === "es" ? es : en);
  switch (intent) {
    case "start": return t("What can I help you arrange?", "¿Qué te ayudo a organizar?");
    case "promo": return promoActive()
      ? t(`This month: ${PHARMACY_PROMO.pct}% off pharmacy orders (until Dec 31). The pharmacist applies it to the total confirmed with you. Free delivery from $${SITE.freeDeliveryFrom} USD.`, `Este mes: ${PHARMACY_PROMO.pct}% de descuento en farmacia (hasta el 31 de diciembre). El farmacéutico lo aplica al total que te confirma. Envío gratis desde $${SITE.freeDeliveryFrom} USD.`)
      : t(`Free pharmacy delivery from $${SITE.freeDeliveryFrom} USD.`, `Envío gratis en farmacia desde $${SITE.freeDeliveryFrom} USD.`);
    case "stores": return t("Five pharmacies in Cabo San Lucas: Ocean Pharmacy (marina), Celeste Pharmacy (downtown) and RMC Pharmacy at Plaza Gali, Plaza Embarcadero and Mercado Marina (open 24 hours). Hotel delivery comes from them.", "Cinco farmacias en Cabo San Lucas: Ocean Pharmacy (marina), Celeste Pharmacy (centro) y RMC Pharmacy en Plaza Gali, Plaza Embarcadero y Mercado Marina (abierta 24 horas). Las entregas a hoteles salen de ellas.");
    case "place": return t("Tell me your hotel or area.", "Dime tu hotel o zona.");
    case "pharm": return t(`Search the pharmacy, send a box photo or a list. A pharmacist confirms stock, price and delivery time before you pay. Free delivery from $${SITE.freeDeliveryFrom} USD.`, `Busca en la farmacia, manda foto de la caja o una lista. Un farmacéutico confirma existencia, precio y tiempo de entrega antes de cobrar. Envío gratis desde $${SITE.freeDeliveryFrom} USD.`);
    case "search": return t("Here it is in our catalog. Add it to your request: a pharmacist confirms stock, price and delivery time before you pay.", "Aquí está en nuestro catálogo. Agrégalo a tu solicitud: un farmacéutico confirma existencia, precio y tiempo de entrega antes de cobrar.");
    case "hours": return t("Hotel delivery and visits: every day, 8 am – 11:30 pm; we confirm the estimated time when you order. Walk-in stores have their own hours (Mercado Marina is open 24 hours).", "Entregas y visitas: todos los días de 8 am a 11:30 pm; te confirmamos el tiempo estimado al pedir. Las sucursales tienen su propio horario (Mercado Marina abre 24 horas).");
    case "rx": return t(`Mexican law requires a prescription only for antibiotics and controlled medicines. If you need one, a doctor can see you by video ($${MEDICAL_PRICES.video}), at the clinic or at your hotel.`, `La ley mexicana pide receta solo para antibióticos y medicamentos controlados. Si la necesitas, un médico te atiende por video ($${MEDICAL_PRICES.video}), en clínica o en tu hotel.`);
    case "book": return t("Open the booking: pharmacy delivery, doctor (hotel, clinic or video) or IV therapy, in one place.", "Abre la reserva: farmacia a domicilio, médico (hotel, clínica o video) o sueroterapia, en un solo lugar.");
    case "photo": return t("Show the package: name, strength and size. Keep names, prescription labels and personal details out of the photo.", "Muestra el empaque: nombre, concentración y tamaño. Deja fuera nombres, etiquetas de receta y datos personales.");
    case "doctor": return t(`A doctor at your hotel, villa or home is $${MEDICAL_PRICES.hotel} USD. Clinic visit $${MEDICAL_PRICES.clinic}, video $${MEDICAL_PRICES.video}. You choose a preferred time; our team confirms the doctor and the exact time.`, `Médico en tu hotel, villa o casa: $${MEDICAL_PRICES.hotel} USD. Consulta en clínica $${MEDICAL_PRICES.clinic}, video $${MEDICAL_PRICES.video}. Eliges un horario preferido; el equipo confirma médico y hora exacta.`);
    case "video": return t(`Video consultations are $${MEDICAL_PRICES.video} USD. Sending the request charges nothing.`, `La videoconsulta cuesta $${MEDICAL_PRICES.video} USD. Enviar la solicitud no genera cargo.`);
    case "iv": return t("Compare nine IV options at your hotel or in clinic. A medical assessment is required before any drip.", "Compara nueve sueros a domicilio o en clínica. Se requiere valoración médica antes de cualquier suero.");
    case "group": return t(`${people} people with standard IVs: ${money(people * IV_GROUP.perPerson)} USD ($${IV_GROUP.perPerson} each). Nothing is charged now. Total Wellness and NAD+ are quoted for groups.`, `${people} personas con sueros estándar: ${money(people * IV_GROUP.perPerson)} USD ($${IV_GROUP.perPerson} c/u). Hoy no se cobra nada. Total Wellness y NAD+ se cotizan para grupos.`);
    case "hotel": return t("We deliver and visit hotels, villas and homes in Cabo San Lucas, the Corridor and San José del Cabo. Access depends on each hotel: often the lobby, reception or gate.", "Entregamos y visitamos hoteles, villas y casas en Cabo San Lucas, el Corredor y San José del Cabo. El acceso depende de cada hotel: muchas veces lobby, recepción o caseta.");
    case "insurance": return t("US and Canadian policies can be checked before your visit. Coverage, reimbursement and direct billing are not guaranteed.", "Podemos verificar pólizas de EE. UU. y Canadá antes de tu cita. No se garantiza cobertura, reembolso ni pago directo.");
    case "lab": return t("Ask for a quote for lab tests, X-ray or ultrasound. Keep reports and private details out of chat.", "Pide cotización de laboratorio, rayos X o ultrasonido. No compartas resultados ni datos privados por chat.");
    case "medical": return t("I can help you arrange care, but a physician should answer medical questions. In an emergency call 911.", "Puedo ayudarte a coordinar atención, pero las dudas médicas las responde un médico. En una emergencia llama al 911.");
    case "emergency": return t("This is not an emergency service. Call 911 now or go to the nearest hospital.", "No somos un servicio de emergencias. Llama al 911 o acude al hospital más cercano.");
    default: return t("I can open a service for you or connect you with our team.", "Puedo abrirte un servicio o pasarte con el equipo.");
  }
}

export type Action = { key: string; label: string; href: string; external?: boolean };

export function actions(intent: Intent, l: L, term = "", found: Found | null = null): Action[] {
  const es = l === "es";
  if (intent === "place" && found) {
    if (found.regional) return [{ key: "ask", label: es ? "Preguntar por WhatsApp" : "Ask on WhatsApp", external: true, href: `${SITE.whatsapp}?text=${encodeURIComponent(es ? `¡Hola! Me hospedo en ${found.name}. ¿Pueden entregar medicamentos o enviar un médico?` : `Hi! I'm staying in ${found.name}. Can you deliver medicine or send a doctor there?`)}` }];
    return [
      { key: "stay", label: es ? "Pedir farmacia aquí" : "Order pharmacy here", href: "/shop" },
      { key: "stay-iv", label: es ? "Sueros" : "IV Therapy", href: `${es ? ES_IV : "/iv-therapy"}#drips` },
      { key: "stay-doctor", label: es ? "Médico" : "Home Doctor", href: `${es ? ES_DOCTOR : "/hotel-doctor-cabo"}#book-home-visit` },
      ...(found.slug ? [{ key: "stay-page", label: es ? "Página del hotel" : "Hotel page", href: `/${found.slug}` }] : []),
    ];
  }
  const A: Record<string, Action> = {
    search: { key: "search", label: es ? `Buscar “${term}”` : `Search “${term}”`, href: `/search?q=${encodeURIComponent(term)}` },
    book: { key: "book", label: es ? "Solicitar o reservar" : "Request or book", href: es ? "/es#book" : "/#book" },
    pharmacy: { key: "pharmacy", label: es ? "Farmacia" : "Pharmacy", href: "/shop" },
    request: { key: "request", label: es ? "Mi solicitud" : "My request", href: "/request" },
    photo: { key: "photo", label: es ? "Enviar foto" : "Send a photo", href: `${SITE.whatsapp}?text=${encodeURIComponent(es ? "¡Hola! Quiero enviar la foto de un producto para consultar disponibilidad." : "Hi! I'd like to send a photo of a product to check availability.")}`, external: true },
    doctor: { key: "doctor", label: es ? `Médico · $${MEDICAL_PRICES.hotel}` : `Book doctor · $${MEDICAL_PRICES.hotel}`, href: `${es ? ES_DOCTOR : "/hotel-doctor-cabo"}#book-home-visit` },
    video: { key: "video", label: es ? `Video · $${MEDICAL_PRICES.video}` : `Request video · $${MEDICAL_PRICES.video}`, href: `${es ? ES_CONSULT : "/doctor-consultation"}#book-video` },
    clinic: { key: "clinic", label: es ? `Clínica · $${MEDICAL_PRICES.clinic}` : `Clinic visit · $${MEDICAL_PRICES.clinic}`, href: `${es ? ES_CONSULT : "/doctor-consultation"}#book-clinic-visit` },
    iv: { key: "iv", label: es ? "Ver sueros" : "Explore IVs", href: `${es ? ES_IV : "/iv-therapy"}#drips` },
    group: { key: "group", label: es ? "Organizar grupo" : "Plan group visit", href: "/group-iv-therapy-villa-cabo" },
    hotel: { key: "hotel", label: es ? "Elegir hotel" : "Find your hotel", href: "/delivery-areas" },
    stores: { key: "stores", label: es ? "Sucursales" : "Our pharmacies", href: "/locations" },
    insurance: { key: "insurance", label: es ? "Verificar póliza" : "Check insurance", href: "/international-insurance" },
    lab: { key: "lab", label: es ? "Cotizar estudios" : "Get a quote", href: "/lab-tests-imaging" },
    call911: { key: "call911", label: es ? "Llamar al 911" : "Call 911", href: "tel:911", external: true },
  };
  const keys: Record<Intent, string[]> = {
    start: ["book", "pharmacy", "doctor", "iv", "photo", "group"],
    promo: ["pharmacy", "book", "photo"],
    stores: ["stores", "book", "hotel"],
    place: ["hotel"],
    pharm: [...(term ? ["search"] : []), "book", "pharmacy", "photo", "stores"],
    search: [...(term ? ["search"] : []), "book", "photo", "request"],
    hours: ["book", "stores", "hotel"],
    rx: ["video", "doctor", "pharmacy"],
    book: ["book", "doctor", "iv"],
    photo: ["photo", "request", "pharmacy"],
    doctor: ["doctor", "clinic", "video", "insurance"],
    video: ["video", "doctor"],
    iv: ["iv", "group"],
    group: ["group", "iv"],
    hotel: ["hotel", "pharmacy", "doctor", "iv"],
    insurance: ["insurance", "doctor"],
    lab: ["lab", "doctor"],
    medical: ["doctor", "video", "clinic"],
    emergency: ["call911"],
    help: ["book", "pharmacy", "doctor", "iv", "photo", "hotel"],
  };
  return keys[intent].map((k) => A[k]);
}

/** Short, verified answers (same facts as the FAQ pages and the configuration). */
export function faq(l: L): { q: string; a: string }[] {
  const hours = "8:00 am – 11:30 pm";
  return l === "es" ? [
    { q: "¿En qué horario entregan?", a: `Todos los días de 8 am a 11:30 pm, en hoteles, villas y casas de Cabo San Lucas, el Corredor y San José del Cabo. Las solicitudes en línea se reciben a cualquier hora.` },
    { q: "¿Cuánto cuesta el envío?", a: `Gratis desde $${SITE.freeDeliveryFrom} USD. En pedidos menores te confirmamos el costo de envío con el total antes de salir.` },
    { q: "¿Necesito receta?", a: "Solo para antibióticos y medicamentos controlados, como exige la ley mexicana. Un farmacéutico revisa cada solicitud antes de entregar." },
    { q: "¿Cuánto cuesta un médico?", a: `Video $${MEDICAL_PRICES.video}, clínica $${MEDICAL_PRICES.clinic} y en tu hotel o villa $${MEDICAL_PRICES.hotel}, en USD con impuestos.` },
    { q: "¿Atienden emergencias?", a: "No. En una emergencia llama al 911 o acude al hospital más cercano." },
  ] : [
    { q: "When do you deliver?", a: `Every day, ${hours}, to hotels, villas and homes in Cabo San Lucas, the Corridor and San José del Cabo. Online requests are received at any time.` },
    { q: "How much is delivery?", a: `Free from $${SITE.freeDeliveryFrom} USD. For smaller orders we confirm the delivery fee with your total before we go.` },
    { q: "Do I need a prescription?", a: "Only for antibiotics and controlled medicines, as Mexican law requires. A pharmacist checks every request before delivery." },
    { q: "How much is a doctor?", a: `Video $${MEDICAL_PRICES.video}, clinic $${MEDICAL_PRICES.clinic} and at your hotel or villa $${MEDICAL_PRICES.hotel}, USD with taxes.` },
    { q: "Is this an emergency service?", a: "No. In an emergency, call 911 or go to the nearest hospital." },
  ];
}
