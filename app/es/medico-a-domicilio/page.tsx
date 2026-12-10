import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookDoctorButton } from "@/components/BookDoctorButton";
import { DoctorCard } from "@/components/DoctorCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { videoPaymentsEnabled } from "@/lib/booking";
import { IV_DRIPS, ivPrice } from "@/lib/ivtherapy";
import { ES_CONSULT, ES_DOCTOR, ES_IV, languages, tr } from "@/lib/lang";
import { VISIT_POLICY } from "@/lib/policy";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";
import { WA_ES, waHref } from "@/lib/whatsapp";

/**
 * Spanish version of /hotel-doctor-cabo (same service, price and booking). Same rules: no promise of immediate
 * availability, no arrival times, no emergency claims, no hotel affiliation.
 */
export const metadata: Metadata = {
  title: { absolute: "Médico a domicilio en Cabo San Lucas | Hotel, villa o casa" },
  description: `Médico a domicilio en tu hotel, villa o casa en Cabo San Lucas, San José del Cabo y el Corredor. Visita $${MEDICAL_PRICES.hotel} USD, impuestos incluidos. Reserva en línea, con cita.`,
  alternates: { canonical: ES_DOCTOR, languages: languages(ES_DOCTOR) },
  openGraph: { url: ES_DOCTOR, locale: "es_MX", title: "Médico a domicilio en Cabo San Lucas | Hotel, villa o casa" },
};

const P = MEDICAL_PRICES;
const INCLUDED = [
  ["Consulta donde estás", "Consulta médica general y exploración en tu hotel, villa o casa."],
  ["Receta si se necesita", "Si necesitas medicamento, el médico puede darte una receta válida en México."],
  ["Español e inglés", "La consulta y las indicaciones en el idioma que prefieras."],
];
/** No están en el precio de la visita: siempre se cotizan antes. */
const APART = [
  ["Medicamentos", `Los cobra nuestra farmacia. Te confirmamos el precio antes de llevarlos, todos los días de 8 am a 11:30 pm; envío gratis desde $${SITE.freeDeliveryFrom} USD.`],
  ["Laboratorio e imagen", "Los coordinamos si el médico los pide y te damos antes la cotización."],
  ["Sueros", `Es otro servicio, desde $${ivPrice(IV_DRIPS[0], "mobile")} USD en tu hotel, después de una valoración médica.`],
];
const HOURS = [
  ["Visitas del médico", "Con cita. Eliges una hora de inicio de 9 am a 9 pm y confirmamos contigo la hora exacta."],
  ["Reserva en línea", "A cualquier hora. La visita queda agendada cuando la confirmamos contigo."],
  ["Entrega de medicamentos", "Todos los días de 8 am a 11:30 pm. Es el horario de la farmacia, no el del médico."],
];
const STEPS = [
  ["Reserva y paga", `Elige tu zona, el lugar y la hora que prefieres, y paga $${P.hotel} USD con tarjeta (Stripe). Recibes un folio y el recibo por correo.`],
  ["Confirmamos", "Por WhatsApp confirmamos el médico, la hora exacta y cómo entrar: en un hotel el médico se registra en recepción con tu nombre y habitación; en una villa o privada acordamos el acceso. Si no podemos atenderte, te reembolsamos el 100%."],
  ["El médico te visita", "Si necesitas medicamento, nuestra farmacia te lo entrega."],
];
const AREAS = [
  ["Cabo San Lucas", "Marina, playa El Médano, Pedregal, Centro y los hoteles hacia el Corredor."],
  ["San José del Cabo", "Sí, el médico va a San José: Zona Hotelera, Centro Histórico, casas y villas. El mismo precio; confirmamos disponibilidad para tu hora por WhatsApp al reservar."],
  ["Corredor Turístico", "Resorts, villas y privadas entre las dos ciudades."],
];
const FAQ = [
  { q: "¿Cuánto cuesta un médico a domicilio en Los Cabos?", a: `La visita a tu hotel, villa o casa cuesta $${P.hotel} USD, con impuestos incluidos. La videoconsulta cuesta $${P.video} y la consulta en clínica $${P.clinic}.` },
  { q: "¿El médico puede ir a mi hotel?", a: "Sí, en Cabo San Lucas, San José del Cabo y el Corredor Turístico. Cada hotel decide cómo entran las visitas: muchos piden registrarse en recepción o en la entrada. Lo coordinamos contigo y, si recepción pide el nombre del médico, te lo damos al confirmar." },
  { q: "¿Qué pasa si mi hotel o privada no permite la visita?", a: `Si tu hotel o propiedad no deja entrar al médico y no podemos atenderte, te reembolsamos el 100%. También puedes elegir videoconsulta ($${P.video} USD) o la clínica ($${P.clinic} USD).` },
  { q: "¿Puedo cancelar?", a: "Sí. La cancelación es gratis con al menos 24 horas de anticipación: escríbenos por WhatsApp con tu folio." },
  { q: "¿A qué horas hay visitas?", a: "Puedes reservar en línea a cualquier hora. Las visitas son con cita y puedes elegir una hora de inicio de 9 am a 9 pm, hora de Los Cabos; confirmamos contigo el médico y la hora exacta." },
  { q: "¿Es un servicio de urgencias?", a: "No. Si hay dolor de pecho, dificultad para respirar, sangrado abundante, pérdida del conocimiento o cualquier emergencia, llama al 911 o acude al hospital más cercano." },
  { q: "¿Me pueden dar receta?", a: "Sí, cuando el médico lo considere adecuado después de la consulta. Nuestra farmacia puede llevarte el medicamento." },
  { q: "¿Aceptan seguro de viaje?", a: "Aceptamos seguros internacionales de gastos médicos y de viaje de Estados Unidos y Canadá, sujetos a verificación de la póliza y confirmación de cobertura. Escríbenos antes de la visita." },
];

export default function MedicoADomicilio() {
  const wa = waHref(WA_ES.hotelDoctor);
  const videoPay = videoPaymentsEnabled();
  const options = [
    { id: "home-visit", t: "En tu hotel, villa o casa", price: P.hotel, d: "Consulta presencial sin salir de donde estás. Cabo San Lucas, San José del Cabo y el Corredor.", cta: "Reservar visita" },
    { id: "video", t: "Videoconsulta", price: P.video, d: "Orientación desde tu teléfono y receta cuando corresponde. Sin exploración física.", cta: videoPay ? "Reservar videoconsulta" : "Solicitar videoconsulta" },
    { id: "clinic-visit", t: "En la clínica", price: P.clinic, d: "Consulta presencial en nuestra clínica asociada, en el Centro de Cabo San Lucas.", cta: "Reservar en clínica" },
  ] as const;
  return (
    <div lang="es">
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "Service", name: "Médico a domicilio en Los Cabos", serviceType: "Médico a domicilio", inLanguage: "es",
          provider: { "@id": orgId }, areaServed: ["Cabo San Lucas", "San José del Cabo", "Los Cabos"],
          offers: { "@type": "Offer", price: P.hotel.toFixed(2), priceCurrency: "USD", url: abs(ES_DOCTOR) },
        },
        faqSchema(FAQ),
      ]} />

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-8 pt-5 md:grid-cols-2 md:pb-16 md:pt-8">
          <div>
            <Breadcrumbs home={{ name: "Inicio", href: "/es" }} items={[{ name: "Médico a domicilio", href: ES_DOCTOR }]} />
            <h1 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-tight md:text-5xl">Médico a domicilio en Los Cabos: en tu hotel, villa o casa</h1>
            <p className="mt-3 max-w-xl leading-relaxed text-slate-600 md:text-lg">Un médico va a donde estás en <strong>Cabo San Lucas, San José del Cabo y el Corredor Turístico</strong>. Con cita, en español o inglés.</p>
            <p className="mt-3 flex items-baseline gap-2"><span className="text-4xl font-extrabold text-brand md:text-5xl">${P.hotel}</span><span className="text-slate-500">USD por visita, impuestos incluidos</span></p>
            <div className="mt-4 grid gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              <BookDoctorButton service="home-visit" label="Reservar médico a domicilio" className="btn btn-primary w-full justify-center !px-6 !py-3.5 sm:w-auto" from={ES_DOCTOR} videoPay={videoPay} />
              <a href={wa} target="_blank" rel="noopener" className="btn btn-outline justify-center">Preguntar por WhatsApp</a>
            </div>
            <DoctorCard es className="mt-5 md:hidden" />
            <p className="mt-4 text-sm text-slate-600">Pagas con tarjeta al reservar; después confirmamos contigo por WhatsApp el médico, la hora y el acceso. {tr("es", VISIT_POLICY)} ¿Prefieres <Link href={ES_CONSULT} className="font-medium text-brand">video ${P.video} o clínica ${P.clinic}</Link>?</p>
          </div>
          <figure className="relative mx-auto hidden w-full max-w-sm md:block">
            <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, médico de ${DOCTOR.clinic}`} width={720} height={900} sizes="384px" className="aspect-[4/5] w-full rounded-3xl object-cover shadow-xl shadow-navy/15" />
            <figcaption className="absolute -bottom-4 left-4 right-4 rounded-2xl bg-white p-4 text-sm shadow-lg ring-1 ring-line"><span className="block font-semibold text-navy">{DOCTOR.name}</span><span className="block text-slate-600">Médico Cirujano y Partero, IPN · Cédula {DOCTOR.license}</span><span className="text-slate-600">Español e inglés</span><span className="mt-1 block text-xs text-slate-500">Al confirmar tu hora te decimos qué médico te atiende.</span></figcaption>
          </figure>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-8">
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"><strong>No es un servicio de urgencias.</strong> Si hay dolor de pecho, dificultad para respirar, sangrado abundante, pérdida del conocimiento o cualquier emergencia, llama al <a href="tel:911" className="font-semibold underline">911</a> o acude al hospital más cercano.</p>

        <section className="py-12" aria-labelledby="incluye">
          <h2 id="incluye" className="text-2xl font-bold tracking-tight md:text-3xl">Qué incluye la visita del médico</h2>
          <p className="mt-2 text-slate-600">Todo por ${P.hotel} USD, impuestos incluidos.</p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                <p className="font-semibold"><span aria-hidden className="mr-2 text-brand">✓</span>{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-4 pb-12 md:grid-cols-2">
          <section className="rounded-2xl bg-surface p-5" aria-labelledby="aparte">
            <h2 id="aparte" className="text-lg font-bold">Qué se cotiza aparte</h2>
            <dl className="mt-3 space-y-2.5 text-sm">{APART.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-slate-600">{d}</dd></div>)}</dl>
          </section>
          <section className="rounded-2xl bg-surface p-5" aria-labelledby="horarios">
            <h2 id="horarios" className="text-lg font-bold">Horarios, hora de Los Cabos</h2>
            <dl className="mt-3 space-y-2.5 text-sm">{HOURS.map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-slate-600">{d}</dd></div>)}</dl>
          </section>
        </div>

        <section className="pb-12" aria-labelledby="pasos">
          <h2 id="pasos" className="text-2xl font-bold tracking-tight md:text-3xl">Cómo funciona</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-surface p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-brand shadow-sm">{i + 1}</span>
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="opciones" className="scroll-mt-20 pb-12" aria-labelledby="opc">
          <h2 id="opc" className="text-2xl font-bold tracking-tight md:text-3xl">¿Visita, videoconsulta o clínica?</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {options.map((o) => (
              <li key={o.id} className="flex flex-col rounded-2xl border border-line bg-white p-5">
                <h3 className="font-semibold">{o.t}</h3>
                <p className="mt-1 text-2xl font-bold text-brand">${o.price} <span className="text-sm font-medium text-slate-500">USD</span></p>
                <p className="mb-4 mt-2 flex-1 text-sm leading-relaxed text-slate-600">{o.d}</p>
                {o.id === "home-visit"
                  ? <a href="#book-home-visit" className="btn btn-primary w-full justify-center">{o.cta}</a>
                  : <BookDoctorButton service={o.id} label={o.cta} className="btn btn-outline w-full justify-center" from={ES_DOCTOR} videoPay={videoPay} />}
              </li>
            ))}
          </ul>
        </section>

        <section id="cobertura" className="scroll-mt-20 pb-12" aria-labelledby="zonas">
          <h2 id="zonas" className="text-2xl font-bold tracking-tight md:text-3xl">Doctor a domicilio en Cabo San Lucas y San José del Cabo</h2>
          <p className="mt-2 max-w-3xl text-slate-600">Dinos el nombre de tu hotel o la ubicación de tu villa o casa y la hora que prefieres. Somos un servicio independiente, sin afiliación con ningún hotel.</p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {AREAS.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line bg-white p-5"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p></li>
            ))}
          </ul>
        </section>

        <section className="pb-12" aria-labelledby="faq">
          <h2 id="faq" className="text-2xl font-bold tracking-tight md:text-3xl">Preguntas frecuentes</h2>
          <div className="mt-5 divide-y divide-slate-200 border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mb-14 rounded-3xl bg-navy px-6 py-10 text-center text-white md:px-12">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Reserva un médico en tu hotel o casa</h2>
          <p className="mx-auto mt-2 max-w-xl text-white/80">Dinos dónde estás y cuándo. ${P.hotel} USD con tarjeta; después confirmamos contigo el médico y la hora.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href="#book-home-visit" className="btn bg-white !px-6 !py-3.5 text-brand hover:bg-surface">Reservar médico</a>
            <a href={wa} target="_blank" rel="noopener" className="btn border border-white/40 !px-6 !py-3.5 text-white hover:bg-white/10">Preguntar por WhatsApp</a>
          </div>
          <p className="mt-5 text-sm text-white/70">¿Buscas otra cosa? <Link href={ES_IV} className="underline">Sueros a domicilio</Link> · <Link href="/es" className="underline">Farmacia a domicilio</Link></p>
        </section>
      </div>
    </div>
  );
}
