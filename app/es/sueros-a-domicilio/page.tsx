import type { Metadata } from "next";
import Link from "next/link";
import { BookDripButton } from "@/components/BookDripButton";
import { BookingError } from "@/components/BookingError";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IvStart } from "@/components/IvStart";
import { IV_DRIPS, IV_GROUP, getDrip, ivPrice } from "@/lib/ivtherapy";
import { ES_DOCTOR, ES_IV, languages } from "@/lib/lang";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { abs } from "@/lib/site";
import { WA_ES, waHref } from "@/lib/whatsapp";

/** Spanish version of /iv-therapy: same drips, prices and booking (all read from lib/ivtherapy). No health claims. */
const std = getDrip("hydration-boost")!, tw = getDrip("myers-cocktail-classic")!, nad = getDrip("nad-performance")!;
const price = ivPrice(std, "mobile");

export const metadata: Metadata = {
  title: { absolute: `Sueros a domicilio en Cabo San Lucas y San José | $${price} USD` },
  description: `Sueros a domicilio en tu hotel, villa o casa en Cabo San Lucas, San José del Cabo y el Corredor. Desde $${price} USD por persona, impuestos incluidos, con valoración médica.`,
  alternates: { canonical: ES_IV, languages: languages(ES_IV) },
  openGraph: { url: ES_IV, locale: "es_MX", images: [std.image] },
};

/** Short descriptions only: what is in it, never a result. */
const ABOUT: Record<string, string> = {
  "hydration-boost": "Suero de hidratación: líquidos y electrolitos para los días de calor en Los Cabos.",
  "hangover-recovery": "Líquidos y vitaminas después de una noche larga; medicamento solo si nuestro equipo médico lo indica.",
  "myers-cocktail-classic": "Mezcla de vitaminas y minerales (cóctel Myers).",
  "beauty-glow": "Glutatión, vitamina C y biotina.",
  "nad-performance": "Infusión de NAD+ con hidratación.",
  "b-complex-energy": "Vitaminas del complejo B, aminoácidos y magnesio.",
  "athletic-performance": "Vitaminas y minerales para después de días activos.",
  "jet-lag-recovery": "Líquidos y vitaminas B después de un vuelo largo.",
  "detox-and-reset": "Glutatión, vitamina C y N-acetilcisteína.",
};
const FACTS: [string, string][] = [
  ["Precio", `Suero estándar $${price} · Total Wellness IV $${ivPrice(tw, "mobile")} · NAD+ $${ivPrice(nad, "mobile")} USD en tu hotel, villa o casa`],
  ["Clínica", `Estándar $${ivPrice(std, "clinic")} · Total Wellness IV $${ivPrice(tw, "clinic")} · NAD+ $${ivPrice(nad, "clinic")} USD en Cabo San Lucas`],
  ["Grupos", `${IV_GROUP.min} personas o más: $${IV_GROUP.perPerson} USD por persona, por WhatsApp`],
  ["Dónde", "Cabo San Lucas · San José del Cabo · Corredor Turístico"],
  ["Cuándo", "Con cita, inicio de 9 am a 9 pm (hora de Los Cabos). Reservas en línea a cualquier hora"],
];
const STEPS = [
  ["Reservas", "Elige zona, suero, fecha y hora, y paga con tarjeta. La propina es opcional."],
  ["Valoración médica", "Antes del suero, nuestro equipo médico revisa tus antecedentes por teléfono o en persona. El equipo decide si es adecuado para ti."],
  ["Confirmamos", "Por WhatsApp confirmamos enfermería, la hora exacta y el acceso a tu hotel o villa. Si no podemos atenderte, te reembolsamos el 100%."],
  ["Te lo aplican", "Enfermería con licencia aplica el suero y te acompaña durante la sesión."],
];
const AREAS = [
  ["Cabo San Lucas", "Marina, Pedregal, playa El Médano y los hoteles, villas y casas de la ciudad."],
  ["San José del Cabo", "Zona Hotelera, Centro Histórico, casas y villas. Confirmamos disponibilidad para tu hora por WhatsApp al reservar."],
  ["Corredor Turístico", "Resorts, villas y privadas entre las dos ciudades."],
];
const FAQ = [
  { q: "¿Cuánto cuestan los sueros a domicilio en Los Cabos?", a: `En tu hotel, villa o casa: suero estándar $${price} USD por persona, Total Wellness IV $${ivPrice(tw, "mobile")} y NAD+ $${ivPrice(nad, "mobile")}, con impuestos incluidos. Grupos de ${IV_GROUP.min} o más: $${IV_GROUP.perPerson} USD por persona en sueros estándar.` },
  { q: "¿Necesito valoración médica?", a: "Sí. Antes de tu primer suero nuestro equipo médico revisa tus antecedentes y descarta contraindicaciones, por teléfono o en persona. Si el suero no es adecuado para ti, no se aplica." },
  { q: "¿Van a hoteles y a casas en San José del Cabo?", a: "Sí, a hoteles, villas y casas en San José del Cabo, al mismo precio que en Cabo San Lucas. No tenemos clínica en San José: los sueros en clínica son en Cabo San Lucas." },
  { q: "¿Quién no debe ponerse un suero?", a: "Algunas condiciones requieren precaución o supervisión médica: embarazo y lactancia, enfermedad renal o cardiaca avanzada, alergia a algún componente, hemocromatosis y deficiencia de G6PD. Lo revisamos en la valoración." },
  { q: "¿Cómo se paga?", a: "El 100% con tarjeta (Stripe) al reservar. Si no podemos atenderte, te reembolsamos el 100%. Los grupos de 3 o más no pagan al solicitar: primero confirmamos por WhatsApp." },
  { q: "¿A qué horas dan el servicio?", a: "Puedes reservar en línea a cualquier hora. Las sesiones son con cita y pueden iniciar de 9 am a 9 pm, hora de Los Cabos; confirmamos contigo la hora exacta." },
  { q: "¿Qué pasa si me siento mal durante el suero?", a: "Avisa de inmediato: enfermería te acompaña y puede detener la infusión en cualquier momento. En una emergencia, llama al 911." },
];

export default function SuerosADomicilio() {
  const wa = waHref(WA_ES.iv);
  return (
    <div lang="es">
      <JsonLd data={[
        faqSchema(FAQ),
        {
          "@context": "https://schema.org", "@type": "Service", name: "Sueros a domicilio en Los Cabos", serviceType: "Sueroterapia a domicilio", inLanguage: "es",
          provider: { "@id": orgId }, areaServed: ["Cabo San Lucas", "San José del Cabo", "Los Cabos"], url: abs(ES_IV),
          offers: { "@type": "Offer", price: price.toFixed(2), priceCurrency: "USD", url: abs(ES_IV) },
        },
      ]} />

      <section className="bg-surface">
        <div className="mx-auto grid max-w-[76rem] gap-8 px-4 pb-12 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-16">
          <div>
            <Breadcrumbs home={{ name: "Inicio", href: "/es" }} items={[{ name: "Sueros a domicilio", href: ES_IV }]} />
            <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">Sueros a domicilio en Los Cabos, en tu hotel, villa o casa</h1>
            <p className="mt-3 max-w-2xl text-slate-600 md:text-lg">Enfermería con licencia va a donde estás en <strong>Cabo San Lucas, San José del Cabo y el Corredor Turístico</strong>.</p>
            <p className="mt-3"><span className="text-3xl font-extrabold text-brand">${price}</span> <span className="text-sm text-slate-600">USD por persona · suero estándar, impuestos incluidos</span></p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:gap-3">
              <a href="#book" className="btn btn-primary !px-6 !py-3.5">Reservar suero a domicilio</a>
              <a href={wa} target="_blank" rel="noopener" className="btn btn-outline !py-3.5">Preguntar por WhatsApp</a>
            </div>
            <p className="mt-3 max-w-xl text-sm text-slate-600"><strong>Primero, valoración médica.</strong> Pagas al reservar; después confirmamos enfermería, hora y acceso por WhatsApp.</p>
            <dl className="mt-5 grid gap-2 text-sm">
              {FACTS.map(([t, d]) => <div key={t} className="flex gap-2 rounded-lg bg-white px-3 py-2 shadow-sm"><dt className="w-16 shrink-0 font-semibold text-brand">{t}</dt><dd className="text-slate-700">{d}</dd></div>)}
            </dl>
          </div>
          <div><IvStart price={price} /></div>
        </div>
      </section>

      <section id="drips" className="section scroll-mt-20" aria-labelledby="menu">
        <BookingError />
        <h2 id="menu" className="h2">Menú de sueros y precios</h2>
        <p className="mt-3 max-w-2xl text-slate-600">Precios a domicilio en USD, impuestos incluidos. Nuestro equipo médico confirma que el suero sea adecuado para ti antes de la sesión.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {IV_DRIPS.map((d) => (
            <li key={d.id} className="flex flex-col rounded-2xl border border-line bg-white p-5">
              <div className="flex items-baseline justify-between gap-3"><h3 className="text-lg font-bold text-navy">{d.name}</h3><p className="whitespace-nowrap text-lg font-bold text-navy">${d.priceUsd}</p></div>
              <p className="mb-4 mt-1 text-sm text-slate-600">{ABOUT[d.id]}</p>
              <BookDripButton id={d.id} className="btn btn-primary mt-auto w-full justify-center" />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-surface" aria-labelledby="pasos">
        <div className="section">
          <h2 id="pasos" className="h2">Cómo funciona</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-xl bg-white p-5 shadow-sm"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section id="cobertura" className="section scroll-mt-20" aria-labelledby="zonas">
        <h2 id="zonas" className="h2">Sueroterapia a domicilio en Cabo San Lucas y San José del Cabo</h2>
        <p className="mt-3 max-w-2xl text-slate-600">En un hotel, pregunta en recepción cómo puede entrar enfermería; en una villa o casa, comparte la ubicación y cómo entrar. Cada propiedad pone sus reglas y no estamos afiliados a ningún hotel.</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {AREAS.map(([t, d]) => <li key={t} className="rounded-xl border border-line p-5"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></li>)}
        </ul>
        <p className="mt-6 text-sm text-slate-600">¿Te sientes mal o necesitas una consulta? <Link href={ES_DOCTOR} className="font-semibold text-brand">Médico a domicilio</Link>. Este servicio no sustituye la atención médica; en una emergencia llama al 911.</p>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-14" aria-labelledby="faq">
        <h2 id="faq" className="h2 text-center">Preguntas frecuentes</h2>
        <div className="mt-8 divide-y divide-slate-200 rounded-xl border border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><a href="#book" className="btn btn-primary">Reservar suero a domicilio</a><a href={wa} target="_blank" rel="noopener" className="btn btn-outline">Preguntar por WhatsApp</a></div>
      </section>
    </div>
  );
}
