import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DoctorCard } from "@/components/DoctorCard";
import { DoctorOptions } from "@/components/DoctorOptions";
import { StickyBar } from "@/components/StickyBar";
import { videoPaymentsEnabled } from "@/lib/booking";
import { ES_CONSULT, ES_DOCTOR, ES_IV, languages } from "@/lib/lang";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";
import { WA_ES, waHref } from "@/lib/whatsapp";

/** Spanish version of /doctor-consultation: choose between hotel visit, video and clinic (same prices and booking). */
export const metadata: Metadata = {
  title: { absolute: "Consulta médica en Cabo San Lucas | Hotel, video o clínica" },
  description: `Compara tres formas de ver a un médico en Los Cabos: en tu hotel $${MEDICAL_PRICES.hotel}, por video $${MEDICAL_PRICES.video} o en clínica $${MEDICAL_PRICES.clinic} USD, impuestos incluidos. Reserva en línea, con cita.`,
  alternates: { canonical: ES_CONSULT, languages: languages(ES_CONSULT) },
  openGraph: { url: ES_CONSULT, locale: "es_MX", title: "Consulta médica en Cabo San Lucas | Hotel, video o clínica" },
};

const P = MEDICAL_PRICES;
const OFFERS: [string, number, string][] = [["Médico a domicilio", P.hotel, ES_DOCTOR], ["Videoconsulta", P.video, ES_CONSULT], ["Consulta en clínica", P.clinic, ES_CONSULT]];

const FAQ = [
  { q: "¿Cuánto cuesta una consulta médica en Cabo San Lucas?", a: `En tu hotel o villa $${P.hotel}, por video $${P.video} y en clínica $${P.clinic} USD, con impuestos incluidos. Los medicamentos y estudios se cotizan aparte.` },
  { q: "¿Puedo consultar a un médico en línea?", a: "Sí, por videollamada desde tu teléfono o computadora, en español o inglés. No hay exploración física, así que el médico puede pedirte que te vean en persona." },
  { q: "¿Dónde está la clínica?", a: `En ${DOCTOR.clinic}, nuestra clínica asociada, en ${SITE.street.split(",")[0]}, Centro de Cabo San Lucas. Abre todos los días de 9 am a 11 pm.` },
  { q: "¿Me pueden dar receta?", a: "Sí, cuando el médico lo considere adecuado después de la consulta. Nuestra farmacia puede llevarte el medicamento todos los días de 8 am a 11:30 pm." },
  { q: "¿Es un servicio de urgencias?", a: "No. Son consultas médicas generales con cita. En una emergencia, llama al 911 o acude al hospital más cercano." },
];

export default function ConsultaMedica() {
  const videoPay = videoPaymentsEnabled();
  const steps = [
    ["Reserva en línea", `Elige la consulta y la hora que prefieres, hora de Los Cabos. ${videoPay ? "Pagas con tarjeta al reservar." : "La visita a tu hotel y la clínica se pagan con tarjeta al reservar; la videoconsulta es una solicitud y no se cobra al enviarla."}`],
    ["Confirmamos", "Por WhatsApp confirmamos contigo el médico y la hora exacta. Si no podemos atenderte, te reembolsamos el 100%."],
    ["Consulta", "El médico te valora y, si corresponde, te da una receta válida en México."],
  ];
  return (
    <div lang="es" className="mx-auto max-w-5xl px-4 py-5 md:py-10">
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "ItemList", name: "Consultas médicas en Cabo San Lucas",
          itemListElement: OFFERS.map(([name, price, url], i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Service", name, provider: { "@id": orgId }, areaServed: "Los Cabos", offers: { "@type": "Offer", price: price.toFixed(2), priceCurrency: "USD", url: abs(url) } } })),
        },
        faqSchema(FAQ),
      ]} />
      <Breadcrumbs home={{ name: "Inicio", href: "/es" }} items={[{ name: "Consulta médica", href: ES_CONSULT }]} />
      <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight md:text-4xl">Consulta médica en Cabo San Lucas y Los Cabos</h1>
      <p className="mb-4 mt-2 max-w-2xl text-slate-600">Ve a un médico en tu hotel, por video o en la clínica, con cita. Precios en USD, impuestos incluidos.</p>
      <DoctorOptions from={ES_CONSULT} videoPay={videoPay} es />
      <StickyBar hideFor="#doctor-options" wa={waHref(WA_ES.doctor)} waLabel="Preguntar por WhatsApp">
        <p className="shrink-0 text-xs leading-tight text-slate-600">Desde<b className="block text-lg leading-tight text-navy">${P.video} USD</b></p>
        <a href="#doctor-options" className="btn btn-primary flex-1 !px-3">Hotel, video o clínica</a>
      </StickyBar>
      <p className="mt-4 text-sm text-slate-600">¿Estás en un hotel o villa? <Link href={ES_DOCTOR} className="font-semibold text-brand underline">Cómo funciona el médico a domicilio</Link>. ¿Dudas? <a href={waHref(WA_ES.doctor)} target="_blank" rel="noopener" className="font-semibold text-brand underline">Pregunta por WhatsApp</a>.</p>
      <DoctorCard es className="mt-6 max-w-xl" />

      <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"><strong>No es un servicio de urgencias.</strong> Si hay dolor de pecho, dificultad para respirar, sangrado abundante, pérdida del conocimiento o cualquier emergencia, llama al <a href="tel:911" className="font-semibold underline">911</a> o acude al hospital más cercano.</p>

      <section className="mt-12" aria-labelledby="pasos">
        <h2 id="pasos" className="text-xl font-semibold">Cómo funciona</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="rounded-2xl bg-brand-soft p-5">
              <p className="text-sm font-bold text-brand">Paso {i + 1}</p>
              <p className="mt-1 font-semibold">{t}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-labelledby="faq">
        <h2 id="faq" className="text-xl font-semibold">Preguntas frecuentes</h2>
        <div className="mt-4 divide-y divide-slate-200 border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <p className="mt-8 text-sm text-slate-600">¿Buscas otra cosa? <Link href={ES_IV} className="font-semibold text-brand underline">Sueros a domicilio</Link> · <Link href="/es" className="font-semibold text-brand underline">Farmacia a domicilio</Link></p>
    </div>
  );
}
