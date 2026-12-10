import type { Metadata } from "next";
import Link from "next/link";
import { BookingError } from "@/components/BookingError";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Cover } from "@/components/Cover";
import { StickyBar } from "@/components/StickyBar";
import { dripHref } from "@/lib/ivpages";
import { IvMenu } from "@/components/IvMenu";
import { IV_DRIPS_ES, IV_GROUP, getDrip, ivPrice } from "@/lib/ivtherapy";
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
  openGraph: { url: ES_IV, locale: "es_MX" },
};

const FACTS: [string, string][] = [
  ["Primero", "Valoración médica por teléfono o en persona, antes de cualquier suero"],
  ["Precio", `Suero estándar $${price} · Total Wellness IV $${ivPrice(tw, "mobile")} · NAD+ $${ivPrice(nad, "mobile")} USD en tu hotel, villa o casa`],
  ["Clínica", `Estándar $${ivPrice(std, "clinic")} · Total Wellness IV $${ivPrice(tw, "clinic")} · NAD+ $${ivPrice(nad, "clinic")} USD en Cabo San Lucas`],
  ["Grupos", `${IV_GROUP.min} personas o más: suero estándar $${IV_GROUP.perPerson} USD por persona, por WhatsApp`],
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
  { q: "¿Cada persona del grupo puede elegir un suero distinto?", a: `Sí. Dos personas pueden elegir sueros distintos en la misma reserva en línea. Para grupos de ${IV_GROUP.min} o más, marca en el catálogo cuántos quieren de cada suero y envíalo por WhatsApp: confirmamos el total antes de que paguen.` },
  { q: "¿Qué pasa si mi hotel no deja entrar a enfermería?", a: "Avísanos en cuanto lo sepas. Cada propiedad pone sus reglas; también puedes recibir tu suero en clínica, en Cabo San Lucas. Si no podemos atenderte, te reembolsamos el 100%." },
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

      <Cover which="bay" alt="Bahía de Cabo San Lucas y Finisterra con luz suave de la tarde">
        <div className="hidden sm:block"><Breadcrumbs home={{ name: "Inicio", href: "/es" }} items={[{ name: "Sueros a domicilio", href: ES_IV }]} /></div>
        <h1 className="text-[1.75rem] font-bold leading-[1.12] tracking-tight text-navy sm:mt-4 md:text-5xl">Sueros a domicilio en Los Cabos, en tu hotel, villa o casa</h1>
        <p className="mt-2 max-w-xl text-[15px] leading-snug text-slate-700 md:mt-4 md:text-lg">Enfermería con licencia va a donde estás en <strong>Cabo San Lucas, el Corredor Turístico y San José del Cabo</strong>.</p>
        <p className="mt-2.5 leading-tight md:mt-4"><span className="text-sm text-slate-700">Desde</span> <span className="text-3xl font-extrabold text-navy md:text-4xl">${price}</span> <span className="text-sm text-slate-700">USD por persona a domicilio</span></p>
        <div id="cover-cta" className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1 md:mt-6">
          <a href="#drips" className="btn btn-primary w-full justify-center !px-8 !py-3.5 sm:w-auto">Elige tu suero</a>
          <a href={wa} target="_blank" rel="noopener" className="mx-auto inline-flex min-h-11 items-center text-sm font-semibold text-brand-dark underline underline-offset-2 sm:mx-0">Preguntar por WhatsApp</a>
        </div>
      </Cover>
      <StickyBar hideFor="#cover-cta, #drips" wa={wa} waLabel="Preguntar por WhatsApp">
        <p className="shrink-0 text-xs leading-tight text-slate-600">Desde<b className="block text-lg leading-tight text-navy">${price} USD</b></p>
        <a href="#drips" className="btn btn-primary flex-1">Elige tu suero</a>
      </StickyBar>

      <section id="drips" className="scroll-mt-16 bg-ivory" aria-labelledby="menu">
        <span id="book" className="block scroll-mt-16" />
        <div className="section !pb-12 !pt-2 lg:!pt-10">
          <BookingError />
          <h2 id="menu" className="h2">Elige tu suero</h2>
          <IvMenu drips={IV_DRIPS_ES} />
        </div>
      </section>

      <section aria-labelledby="pasos">
        <div className="section">
          <h2 id="pasos" className="h2">Suero intravenoso en tu hotel: cómo funciona</h2>
          <dl className="mt-6 grid gap-2 text-sm">
            {FACTS.map(([t, d]) => <div key={t} className="flex gap-2 rounded-lg border border-line bg-white px-3 py-2"><dt className="w-16 shrink-0 font-semibold text-brand">{t}</dt><dd className="text-slate-700">{d}</dd></div>)}
          </dl>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-xl bg-surface p-5"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p></li>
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
        <p className="mt-6 text-sm text-slate-600">También te puede interesar: <Link href={dripHref("jet-lag-recovery", true)} className="font-semibold text-brand">Suero después de un vuelo largo</Link> · <Link href={dripHref("athletic-performance", true)} className="font-semibold text-brand">Suero después del golf o entrenar</Link> · <Link href={dripHref("beauty-glow", true)} className="font-semibold text-brand">Suero de glutatión</Link></p>
        <p className="mt-3 text-sm text-slate-600">¿Te sientes mal o necesitas una consulta? <Link href={ES_DOCTOR} className="font-semibold text-brand">Médico a domicilio</Link>. Este servicio no sustituye la atención médica; en una emergencia llama al 911.</p>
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
        <div className="mt-8 flex flex-wrap justify-center gap-3"><a href="#drips" className="btn btn-primary">Elige tu suero</a><a href={wa} target="_blank" rel="noopener" className="btn btn-outline">Preguntar por WhatsApp</a></div>
      </section>
    </div>
  );
}
