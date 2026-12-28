import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookAnything } from "@/components/BookAnything";
import { PromoBanner } from "@/components/PromoBanner";
import { BookDripButton } from "@/components/BookDripButton";
import { ConciergeNudge } from "@/components/Concierge";
import { HeroSearch } from "@/components/HeroSearch";
import { IconArrow, IconCard, IconDrip, IconFlask, IconPill, IconSparkle, IconStethoscope } from "@/components/Icons";
import { videoPaymentsEnabled } from "@/lib/booking";
import { ES_CONSULT, ES_DOCTOR, ES_IV } from "@/lib/lang";
import { dripHref } from "@/lib/ivpages";
import { dripImage } from "@/lib/ivphotos";
import { IV_DRIPS_ES, IV_GROUP, ivPrice } from "@/lib/ivtherapy";
import { LOCATIONS } from "@/lib/locations";
import { JsonLd, faqSchema } from "@/lib/seo";
import { RX_NOTE, SITE } from "@/lib/site";
import { DOCTOR, MEDICAL_PRICES } from "@/lib/team";

export const metadata: Metadata = {
  title: { absolute: "Farmacia a domicilio en Cabo San Lucas | CMC Pharmacy Cabo" },
  description: "Farmacia a domicilio en Cabo San Lucas y San José del Cabo, 8 am a 11:30 pm. Médico a domicilio, videoconsulta y sueroterapia. Envío gratis desde $99 USD.",
  alternates: { canonical: "/es", languages: { en: "/", es: "/es", "x-default": "/" } },
  openGraph: { url: "/es", locale: "es_MX", title: "Farmacia a domicilio en Cabo San Lucas | CMC Pharmacy Cabo" },
};

const INTENTS = [
  { icon: IconPill, t: "Necesito medicamentos", d: "Arma tu solicitud; un farmacéutico confirma disponibilidad y total.", href: "/shop" },
  { icon: IconStethoscope, t: "Necesito un médico", d: `Video $${MEDICAL_PRICES.video}, clínica $${MEDICAL_PRICES.clinic}, en tu hotel $${MEDICAL_PRICES.hotel} USD.`, href: ES_CONSULT },
  { icon: IconDrip, t: "Necesito sueroterapia", d: "En tu hotel, villa o casa desde $159 USD, después de una valoración médica.", href: ES_IV },
  { icon: IconFlask, t: "Necesito un estudio", d: "Laboratorio, rayos X y ultrasonido, coordinados por nuestros médicos.", href: "/lab-tests-imaging" },
  { icon: IconCard, t: "Tengo seguro de viaje", d: "Pólizas de EE. UU. y Canadá, verificadas antes de la consulta.", href: "/international-insurance" },
  { icon: IconSparkle, t: "Medicina estética", d: "Labios, toxina botulínica, rejuvenecimiento y luminosidad facial.", href: "/aesthetic-medicine" },
];

const FAQ = [
  { q: "¿Hay una farmacia cerca de mí en Cabo San Lucas?", a: `Sí. La red ${SITE.parent} tiene ${LOCATIONS.length} farmacias en Cabo San Lucas abiertas todos los días (el horario varía por sucursal; Mercado Marina abre 24 horas), y ${SITE.name}, su servicio a domicilio, entrega en hoteles, villas y casas de 8 am a 11:30 pm.` },
  { q: "¿Cuánto cuesta el envío?", a: `Es gratis en pedidos desde $${SITE.freeDeliveryFrom} USD. En pedidos menores confirmamos el costo de envío junto con el total antes de salir.` },
  { q: "¿Pago en línea?", a: `Sí, si quieres. En la tienda en línea, los productos sin receta se pueden pagar con tarjeta; la cobramos solo después de confirmar que hay existencia. También puedes enviar una solicitud y acordar el pago con el farmacéutico. La sueroterapia, la visita médica a tu hotel${videoPaymentsEnabled() ? ", la videoconsulta" : ""} y la consulta en clínica se pagan con tarjeta al reservar; si no podemos atenderte, te reembolsamos el 100%. ${videoPaymentsEnabled() ? "Los estudios son solicitudes" : "La videoconsulta y los estudios son solicitudes"}: no se cobra nada al enviarlas.` },
  { q: "¿Venden medicamentos con receta?", a: `Sí. ${RX_NOTE.es} Si necesitas receta y no tienes una, nuestros médicos te atienden por video, en la clínica o en tu hotel.` },
  { q: "¿Aceptan seguros internacionales?", a: "Aceptamos seguros internacionales de gastos médicos y de viaje de Estados Unidos y Canadá, sujetos a verificación de la póliza y confirmación de cobertura, antes de recibir servicios médicos." },
  { q: "¿Es un servicio de urgencias?", a: "No. En una emergencia llama al 911 o acude al hospital más cercano." },
];

export default function Inicio() {
  return (
    <div lang="es">
      <JsonLd data={faqSchema(FAQ)} />
      <section className="bg-surface">
        {/* Phones: title beside the photo, like the English home. Desktop: text left, photo right. All of it shows without scrolling. */}
        <div className="wrap grid grid-cols-[1.25fr_1fr] gap-x-3 pb-3 pt-4 lg:grid-cols-[1.05fr_1fr] lg:gap-x-10 lg:pt-10 lg:[@media(max-height:760px)]:pt-5">
          <div className="self-center lg:self-end">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy ring-1 ring-line max-sm:rounded-xl max-sm:px-2.5 max-sm:text-balance max-sm:text-[11px] max-sm:leading-snug"><span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden />Farmacéuticos por WhatsApp de 8 am a 11:30 pm</p>
            <h1 className="mt-3 font-display text-[clamp(1.55rem,1rem+2.6vw,2.6rem)] font-extrabold leading-[1.04] tracking-tight text-navy lg:mt-5 lg:text-6xl lg:leading-[1.02] lg:[@media(max-height:760px)]:mt-3 lg:[@media(max-height:760px)]:text-5xl">¿Cómo podemos ayudarte hoy?</h1>
          </div>
          <div className="relative min-h-[172px] overflow-hidden rounded-3xl shadow-navy/20 lg:row-span-2 lg:h-[460px] lg:self-center lg:rounded-[2rem] lg:shadow-2xl lg:[@media(max-height:760px)]:h-[396px]">
            <Image src="/locations/plaza-gali/05-counter-team.jpg" alt="Farmacéutica en el mostrador de nuestra farmacia Plaza Gali en Cabo San Lucas" fill priority sizes="(min-width: 1024px) 560px, 44vw" className="object-cover object-[80%_50%] lg:object-center" />
          </div>
          <div className="col-span-2 lg:col-span-1">
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600 lg:mt-4 lg:text-lg lg:[@media(max-height:760px)]:mt-3 lg:[@media(max-height:760px)]:text-base">Atención médica y farmacia a domicilio en Los Cabos. Farmacéuticos y médicos bilingües, en tu hotel, villa o casa.</p>
            <HeroSearch lang="es" compact className="mt-4 lg:mt-6 lg:[@media(max-height:760px)]:mt-4" />
            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:gap-3">
              <BookAnything videoPay={videoPaymentsEnabled()} className="btn btn-primary !py-3.5 max-sm:col-span-2" label="Solicitar o reservar" />
              <Link href={ES_IV} className="btn btn-navy !py-3.5 max-sm:!px-2 max-sm:text-sm">Sueros a domicilio</Link>
              <Link href={ES_DOCTOR} className="btn btn-outline !py-3.5 max-sm:!px-2 max-sm:text-sm">Médico a domicilio</Link>
            </div>
          </div>
        </div>
        <div className="wrap grid items-center gap-4 pb-10 pt-3 lg:grid-cols-2 lg:gap-10 lg:[@media(max-height:760px)]:pt-20">
          <PromoBanner es />
          <p className="text-sm text-slate-500">El catálogo de farmacia está en inglés por ahora; las reservas de médico y suero ya están en español. También te atendemos en español por WhatsApp ({SITE.whatsappDisplay}) o teléfono ({SITE.phone}).</p>
        </div>
      </section>

      {/* Diseño B V3: guía virtual y tira de sueros; "Reservar" abre la reserva aquí mismo */}
      <section className="mx-auto max-w-[73.75rem] px-4 pt-8" aria-labelledby="es-sueros">
        <ConciergeNudge es text="Dime qué necesitas y te lo abro." />
        <div className="mt-6 flex items-end justify-between gap-4">
          <h2 id="es-sueros" className="h2">Sueros a domicilio</h2>
          <Link href={`${ES_IV}#drips`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-brand">Ver los {IV_DRIPS_ES.length}<IconArrow className="h-4 w-4" /></Link>
        </div>
        <p className="mt-1 text-sm text-slate-600">USD por persona en tu hotel o villa, impuestos incluidos. Requiere valoración médica. Grupos de {IV_GROUP.min} o más: ${IV_GROUP.perPerson} USD por persona en sueros estándar.</p>
        <ul className="strip -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-3" aria-label="Sueros">
          {IV_DRIPS_ES.map((d) => {
            const pic = dripImage(d, true);
            return (
              <li key={d.id} className="flex w-[46%] min-w-[150px] shrink-0 flex-col gap-1.5 rounded-[14px] border border-line bg-white p-2.5 sm:w-[30%] lg:w-[23%]">
                <Link href={dripHref(d.id, true)} className="block">
                  <Image src={pic.src} alt={pic.alt} width={600} height={600} sizes="(min-width: 1024px) 270px, 46vw" className="aspect-square w-full rounded-[10px] object-cover" />
                  <span className="mt-2 block text-[14px] font-bold leading-tight text-navy">{d.short}</span>
                </Link>
                <span className="text-[13px] text-slate-600">${ivPrice(d, "mobile")} USD · a domicilio</span>
                <BookDripButton id={d.id} label="Reservar" className="btn btn-primary mt-auto min-h-11 w-full !px-2 text-[13px]" />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="section !pt-14" aria-labelledby="es-int">
        <h2 id="es-int" className="sr-only">¿Qué necesitas?</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INTENTS.map(({ icon: I, t, d, href }) => (
            <li key={t}><Link href={href} className="card card-hover group flex h-full gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><I className="h-6 w-6" /></span>
              <span><span className="block font-display text-lg font-bold text-navy">{t}</span><span className="mt-1 block text-sm text-slate-600">{d}</span></span>
            </Link></li>
          ))}
        </ul>
      </section>

      <section className="bg-sand" aria-labelledby="es-como">
        <div className="section">
          <p className="eyebrow">Cómo funciona</p>
          <h2 id="es-como" className="h2 mt-2">De tu solicitud a tu puerta</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {[["Dinos qué necesitas", "Agrega productos a tu solicitud o envíanos una lista o foto de la caja por WhatsApp."], ["Un farmacéutico confirma", "Disponibilidad, requisitos de receta, precio total y hora de entrega, antes de cobrar."], ["Te lo entregamos", "En tu hotel, villa o casa, todos los días de 8 am a 11:30 pm. Algunos hoteles solo reciben en recepción: coordinamos la entrega contigo."]].map(([t, d], i) => (
              <li key={t} className="card p-6"><span className="font-display text-sm font-bold text-brand">0{i + 1}</span><h3 className="mt-2 font-semibold text-navy">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section grid items-center gap-10 md:grid-cols-[280px_1fr]" aria-labelledby="es-med">
        <Image src={DOCTOR.photo} alt={`${DOCTOR.name}, médico de ${DOCTOR.clinic}`} width={720} height={900} sizes="280px" className="w-full max-w-[280px] rounded-2xl object-cover" />
        <div>
          <p className="eyebrow">Tu médico en Los Cabos</p>
          <h2 id="es-med" className="h2 mt-2">Médico a domicilio, en clínica o por video</h2>
          <p className="mt-3 text-slate-600">Consulta con {DOCTOR.name}, médico cirujano y partero ({DOCTOR.school}), cédula profesional {DOCTOR.license}, de {DOCTOR.clinic}. Precios en USD con impuestos incluidos.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {[["Videoconsulta", MEDICAL_PRICES.video], ["Consulta en clínica", MEDICAL_PRICES.clinic], ["Médico en tu hotel", MEDICAL_PRICES.hotel]].map(([k, v]) => (
              <li key={String(k)} className="card p-4 text-center"><p className="font-display text-2xl font-extrabold text-brand">${v}</p><p className="text-sm text-slate-600">{k}</p></li>
            ))}
          </ul>
          <Link href={ES_CONSULT} className="mt-6 inline-flex items-center gap-1.5 font-semibold text-brand">Reservar una consulta<IconArrow /></Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-6" aria-labelledby="es-faq">
        <h2 id="es-faq" className="h2 text-center">Preguntas frecuentes</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium text-navy">{f.q}<span aria-hidden className="text-xl text-brand transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
