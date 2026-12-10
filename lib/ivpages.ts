// One page per IV drip (/iv-therapy/<slug> and /es/sueros-a-domicilio/<slug>) and the "what do you need" filter of the
// catalog. Client-safe. Names, formulas and prices come from lib/ivtherapy.ts; the words here only help to choose.
// Rules: what is in the drip and how it differs from the closest one. Never a result, a cure or a comparison of effects.
import { ES_IV } from "@/lib/lang";

type Copy = {
  /** <title> and meta description */ title: string; desc: string;
  h1: string;
  /** What you are booking, in one or two sentences. */ lead: string;
  /** How it differs from the closest drip. */ diff: string;
  /** Special condition, when there is one. */ note?: string;
};
export type IvPage = { id: string; slug: string; near: string; /** The note links to the doctor. */ doctor?: boolean; en: Copy; es: Copy };

/** The slugs are also listed in lib/ivslugs.ts (hreflang and the EN/ES switch); a test keeps both lists equal. */
export const IV_PAGES: IvPage[] = [
  {
    id: "jet-lag-recovery", slug: "jet-lag-recovery", near: "hydration-boost",
    en: {
      title: "Post-Flight IV in Cabo San Lucas | After a Long Flight",
      desc: "Post-flight IV hydration at your hotel or villa in Los Cabos: Jet Lag Recovery, with saline, B vitamins and magnesium. Pick your landing day and time.",
      h1: "Post-Flight IV Hydration in Los Cabos",
      lead: "You book Jet Lag Recovery: saline with B-complex, vitamin B12, magnesium and amino acids, at your hotel or villa after you land.",
      diff: "Both are saline with magnesium and B-complex. Jet Lag Recovery adds vitamin B12 and amino acids; Hydration Boost adds electrolytes instead.",
      note: "Choose your landing day and a time after you expect to be at your hotel. If your flight is late, message us on WhatsApp. It is hydration and vitamins after a flight; we don't promise it will take jet lag away.",
    },
    es: {
      title: "Suero después de un vuelo largo en Los Cabos | Jet Lag Recovery",
      desc: "Suero después de tu vuelo, en tu hotel o villa en Los Cabos: Jet Lag Recovery, con solución salina, vitaminas B y magnesio. Elige el día y la hora.",
      h1: "Suero después de un vuelo largo en Los Cabos",
      lead: "Reservas Jet Lag Recovery: solución salina con complejo B, vitamina B12, magnesio y aminoácidos, en tu hotel o villa después de aterrizar.",
      diff: "Los dos llevan solución salina, magnesio y complejo B. Jet Lag Recovery agrega vitamina B12 y aminoácidos; Hydration Boost agrega electrolitos.",
      note: "Elige el día en que llegas y una hora en la que ya estés en tu hotel. Si tu vuelo se retrasa, escríbenos por WhatsApp. Es hidratación y vitaminas después de un vuelo; no prometemos que quite el jet lag.",
    },
  },
  {
    id: "athletic-performance", slug: "athletic-performance", near: "hydration-boost", doctor: true,
    en: {
      title: "Muscle Recovery IV in Cabo San Lucas | After Golf or a Workout",
      desc: "Muscle and athletic recovery IV at your hotel or villa in Los Cabos, for after golf, surfing or training: vitamins, minerals and glutathione.",
      h1: "Muscle & Athletic Recovery IV in Los Cabos",
      lead: "Our drip for after a round of golf, a surf session or a hard workout: vitamin C, glutathione, B-complex, vitamin B6, calcium and zinc. On our menu it was called Athletic Performance.",
      diff: "Hydration Boost is fluids with electrolytes, magnesium and B-complex. This one is about vitamins, minerals and glutathione.",
      note: "It is not a treatment for an injury, and we don't promise faster recovery. For pain, swelling or a fall, see a doctor first.",
    },
    es: {
      title: "Suero para deportistas en Los Cabos | Después del golf o entrenar",
      desc: "Suero para después del golf, el surf o el entrenamiento, en tu hotel o villa en Los Cabos: vitaminas, minerales y glutatión.",
      h1: "Suero después del golf o el entrenamiento en Los Cabos",
      lead: "Nuestro suero para después de jugar golf, surfear o entrenar: vitamina C, glutatión, complejo B, vitamina B6, calcio y zinc. Antes se llamaba Athletic Performance.",
      diff: "Hydration Boost lleva líquidos con electrolitos, magnesio y complejo B. Este lleva vitaminas, minerales y glutatión.",
      note: "No es tratamiento para una lesión ni prometemos una recuperación más rápida. Si hay dolor, hinchazón o una caída, primero ve a un médico.",
    },
  },
  {
    id: "hydration-boost", slug: "hydration-boost", near: "jet-lag-recovery",
    en: {
      title: "IV Hydration in Cabo San Lucas | Hydration Boost at Your Hotel",
      desc: "IV hydration at your hotel or villa in Cabo San Lucas, San José del Cabo and the Corridor. Hydration Boost: saline, electrolytes, magnesium and B-complex.",
      h1: "IV Hydration in Los Cabos: Hydration Boost",
      lead: "Our simplest drip: saline with electrolytes, magnesium and B-complex, for hot days, beach days and days out fishing.",
      diff: "Hydration Boost is the one with electrolytes. Jet Lag Recovery starts from the same saline, magnesium and B-complex, and adds vitamin B12 and amino acids.",
    },
    es: {
      title: "Suero hidratante en Los Cabos | Hydration Boost a domicilio",
      desc: "Suero hidratante en tu hotel, villa o casa en Cabo San Lucas, San José del Cabo y el Corredor. Con electrolitos, magnesio y complejo B.",
      h1: "Suero hidratante en Los Cabos: Hydration Boost",
      lead: "Nuestro suero más sencillo: solución salina con electrolitos, magnesio y complejo B, para días de calor, playa o pesca.",
      diff: "Hydration Boost es el que lleva electrolitos. Jet Lag Recovery parte de la misma solución salina con magnesio y complejo B, y agrega vitamina B12 y aminoácidos.",
    },
  },
  {
    id: "hangover-recovery", slug: "hangover-recovery", near: "hydration-boost", doctor: true,
    en: {
      title: "Hangover IV in Cabo San Lucas | After a Night Out",
      desc: "An IV drip at your hotel or villa after a night out in Cabo: saline, magnesium and B vitamins, with a medical assessment first.",
      h1: "Hangover Recovery IV in Los Cabos",
      lead: "For the morning after a night out: saline with magnesium, B-complex and vitamin B6. Anti-nausea or anti-inflammatory medication is added only if our medical team indicates it for you.",
      diff: "Hydration Boost has electrolytes and no medication. Choose Hangover Recovery if you want our medical team to consider medication for nausea or discomfort.",
      note: "Repeated vomiting, confusion, fainting, chest pain or trouble breathing is not for a drip: call 911.",
    },
    es: {
      title: "Suero para la cruda en Cabo San Lucas | En tu hotel o villa",
      desc: "Suero en tu hotel o villa después de una noche larga en Cabo: solución salina, magnesio y vitaminas B, con valoración médica antes.",
      h1: "Suero para la cruda en Los Cabos: Hangover Recovery",
      lead: "Para la mañana después de una noche larga: solución salina con magnesio, complejo B y vitamina B6. El medicamento para la náusea o antiinflamatorio se agrega solo si nuestro equipo médico lo indica para ti.",
      diff: "Hydration Boost lleva electrolitos y no lleva medicamento. Elige Hangover Recovery si quieres que el equipo médico valore un medicamento para la náusea o el malestar.",
      note: "Vómito repetido, confusión, desmayo, dolor de pecho o dificultad para respirar no son para un suero: llama al 911.",
    },
  },
  {
    id: "beauty-glow", slug: "beauty-glow", near: "detox-and-reset",
    en: {
      title: "Glutathione IV in Cabo San Lucas | Beauty Glow Drip",
      desc: "Glutathione IV at your hotel or villa in Los Cabos: Beauty Glow, with glutathione, vitamin C and biotin. The glutathione is included in the price.",
      h1: "Glutathione IV in Los Cabos: Beauty Glow",
      lead: "You book Beauty Glow: glutathione with vitamin C and biotin. The glutathione is part of the drip, with no extra charge.",
      diff: "Both have glutathione and vitamin C. Beauty Glow adds biotin; Detox & Reset adds B-complex, magnesium and N-acetyl cysteine.",
      note: "Our Muscle & Athletic Recovery IV also contains glutathione. We don't sell glutathione on its own or as an add-on, and we don't promise a change in your skin.",
    },
    es: {
      title: "Suero de glutatión en Cabo San Lucas | Beauty Glow",
      desc: "Suero de glutatión en tu hotel o villa en Los Cabos: Beauty Glow, con glutatión, vitamina C y biotina. El glutatión está incluido en el precio.",
      h1: "Suero de glutatión en Los Cabos: Beauty Glow",
      lead: "Reservas Beauty Glow: glutatión con vitamina C y biotina. El glutatión es parte del suero, sin cargo extra.",
      diff: "Los dos llevan glutatión y vitamina C. Beauty Glow agrega biotina; Detox & Reset agrega complejo B, magnesio y N-acetilcisteína.",
      note: "Muscle & Athletic Recovery IV también lleva glutatión. No vendemos glutatión solo ni como complemento, y no prometemos cambios en tu piel.",
    },
  },
  {
    id: "detox-and-reset", slug: "detox-and-reset", near: "beauty-glow",
    en: {
      title: "Glutathione & NAC IV in Cabo San Lucas | Detox & Reset",
      desc: "Detox & Reset IV at your hotel or villa in Los Cabos: glutathione, vitamin C, B-complex, magnesium and N-acetyl cysteine (NAC).",
      h1: "Detox & Reset IV in Los Cabos",
      lead: "Glutathione with vitamin C, B-complex, magnesium and N-acetyl cysteine (NAC). The glutathione is included, with no extra charge.",
      diff: "Both have glutathione and vitamin C. Detox & Reset adds NAC, B-complex and magnesium; Beauty Glow adds biotin.",
      note: "Detox & Reset is the name of the drip. We don't claim that it removes toxins or treats the liver.",
    },
    es: {
      title: "Suero de glutatión y NAC en Cabo San Lucas | Detox & Reset",
      desc: "Detox & Reset en tu hotel o villa en Los Cabos: glutatión, vitamina C, complejo B, magnesio y N-acetilcisteína (NAC).",
      h1: "Suero Detox & Reset en Los Cabos",
      lead: "Glutatión con vitamina C, complejo B, magnesio y N-acetilcisteína (NAC). El glutatión está incluido, sin cargo extra.",
      diff: "Los dos llevan glutatión y vitamina C. Detox & Reset agrega NAC, complejo B y magnesio; Beauty Glow agrega biotina.",
      note: "Detox & Reset es el nombre del suero. No afirmamos que elimine toxinas ni que trate el hígado.",
    },
  },
  {
    id: "b-complex-energy", slug: "b-complex-energy", near: "myers-cocktail-classic",
    en: {
      title: "B12 & B-Complex IV in Cabo San Lucas | B-Complex Energy",
      desc: "B12 and B-complex IV at your hotel or villa in Los Cabos: B-Complex Energy, with B vitamins, amino acids and magnesium.",
      h1: "B12 and B-Complex IV in Los Cabos",
      lead: "You book B-Complex Energy: B-complex, vitamin B12, amino acids and magnesium.",
      diff: "Both have B-complex, vitamin B12 and magnesium. Total Wellness IV adds vitamin C and calcium and costs more; B-Complex Energy adds amino acids.",
    },
    es: {
      title: "Suero de B12 y complejo B en Cabo San Lucas | B-Complex Energy",
      desc: "Suero de vitamina B12 y complejo B en tu hotel o villa en Los Cabos: B-Complex Energy, con aminoácidos y magnesio.",
      h1: "Suero de vitamina B12 y complejo B en Los Cabos",
      lead: "Reservas B-Complex Energy: complejo B, vitamina B12, aminoácidos y magnesio.",
      diff: "Los dos llevan complejo B, vitamina B12 y magnesio. Total Wellness IV agrega vitamina C y calcio y cuesta más; B-Complex Energy agrega aminoácidos.",
    },
  },
  {
    id: "myers-cocktail-classic", slug: "total-wellness-iv", near: "b-complex-energy",
    en: {
      title: "Myers' Cocktail IV in Cabo San Lucas | Total Wellness IV",
      desc: "Myers' cocktail at your hotel or villa in Los Cabos: Total Wellness IV, with vitamin C, B-complex, B12, magnesium and calcium.",
      h1: "Total Wellness IV (Myers' Cocktail) in Los Cabos",
      lead: "Our multivitamin drip, the Myers' cocktail: vitamin C, B-complex, vitamin B12, magnesium and calcium.",
      diff: "Both have B-complex, vitamin B12 and magnesium. Total Wellness IV adds vitamin C and calcium; B-Complex Energy adds amino acids and costs less.",
      note: "For groups of 3 or more we quote this drip on WhatsApp.",
    },
    es: {
      title: "Suero multivitamínico en Cabo San Lucas | Total Wellness IV",
      desc: "Suero multivitamínico (cóctel de Myers) en tu hotel o villa en Los Cabos: vitamina C, complejo B, B12, magnesio y calcio.",
      h1: "Suero multivitamínico en Los Cabos: Total Wellness IV (Myers)",
      lead: "Nuestro suero multivitamínico, el cóctel de Myers: vitamina C, complejo B, vitamina B12, magnesio y calcio.",
      diff: "Los dos llevan complejo B, vitamina B12 y magnesio. Total Wellness IV agrega vitamina C y calcio; B-Complex Energy agrega aminoácidos y cuesta menos.",
      note: "Para grupos de 3 o más, este suero se cotiza por WhatsApp.",
    },
  },
  {
    id: "nad-performance", slug: "nad-performance", near: "b-complex-energy",
    en: {
      title: "NAD+ IV in Cabo San Lucas | At Your Hotel or In Clinic",
      desc: "NAD+ IV in Los Cabos, at your hotel or villa or in clinic in Cabo San Lucas, for the same price. Medical assessment first.",
      h1: "NAD+ IV in Los Cabos",
      lead: "An infusion of NAD+ (nicotinamide adenine dinucleotide), given by a licensed nurse after a medical assessment.",
      diff: "B-Complex Energy has B vitamins, amino acids and magnesium, with no NAD+.",
      note: "NAD+ costs the same at your hotel and in clinic. For groups of 3 or more we quote it on WhatsApp. The nurse confirms how long your session takes, so leave room in your day.",
    },
    es: {
      title: "NAD+ en Cabo San Lucas | Suero en tu hotel o en clínica",
      desc: "Suero de NAD+ en Los Cabos, en tu hotel o villa o en clínica en Cabo San Lucas, al mismo precio. Con valoración médica antes.",
      h1: "Suero de NAD+ en Los Cabos",
      lead: "Infusión de NAD+ (nicotinamida adenina dinucleótido), aplicada por enfermería con licencia después de una valoración médica.",
      diff: "B-Complex Energy lleva vitaminas B, aminoácidos y magnesio, sin NAD+.",
      note: "NAD+ cuesta lo mismo en tu hotel y en clínica. Para grupos de 3 o más se cotiza por WhatsApp. Enfermería te confirma la duración de la sesión: deja tiempo en tu día.",
    },
  },
];

export const ivPageOf = (id: string) => IV_PAGES.find((p) => p.id === id);
export const ivPageBySlug = (slug: string) => IV_PAGES.find((p) => p.slug === slug);
/** Link to a drip's page, in English or Spanish. */
export const dripHref = (id: string, es = false) => `${es ? ES_IV : "/iv-therapy"}/${ivPageOf(id)?.slug ?? ""}`;

/** Drips whose formula lists glutathione (lib/ivtherapy.ts). It is an ingredient: never charged apart. */
export const hasGlutathione = (d: { includes: string }) => /glutathione|glutati[oó]n/i.test(d.includes);

/** "What do you need?": the catalog filter. Ids are codes that can go to analytics; they say nothing about a person. */
export const NEEDS: { id: string; label: string; ids: string[] }[] = [
  { id: "flight", label: "After a long flight", ids: ["jet-lag-recovery", "hydration-boost"] },
  { id: "workout", label: "After golf or a workout", ids: ["athletic-performance", "hydration-boost"] },
  { id: "hydration", label: "Hydration", ids: ["hydration-boost", "jet-lag-recovery"] },
  { id: "nightout", label: "After a night out", ids: ["hangover-recovery", "hydration-boost"] },
  { id: "glutathione", label: "Contains glutathione", ids: ["beauty-glow", "athletic-performance", "detox-and-reset"] },
  { id: "vitamins", label: "Vitamins & NAD+", ids: ["myers-cocktail-classic", "b-complex-energy", "nad-performance"] },
];
