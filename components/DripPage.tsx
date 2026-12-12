import Image from "next/image";
import Link from "next/link";
import { BookingError } from "@/components/BookingError";
import { BackToCatalog } from "@/components/BackToCatalog";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DripBuy } from "@/components/DripBuy";
import { NEEDS, dripHref, hasGlutathione, ivPageOf, type IvPage } from "@/lib/ivpages";
import { dripImage, isPhoto } from "@/lib/ivphotos";
import { IV_DRIPS, IV_DRIPS_ES, IV_GROUP, groupQuoted, ivPrice } from "@/lib/ivtherapy";
import { ES_CONSULT, ES_DOCTOR, ES_IV } from "@/lib/lang";
import { JsonLd, faqSchema, orgId } from "@/lib/seo";
import { abs } from "@/lib/site";
import { WA, WA_ES, waHref } from "@/lib/whatsapp";

/** One IV drip: what it is, how it differs from the closest one, price by place, what happens after booking. */
export function DripPage({ page, es = false }: { page: IvPage; es?: boolean }) {
  const t = (en: string, sp: string) => (es ? sp : en);
  const c = es ? page.es : page.en;
  const list = es ? IV_DRIPS_ES : IV_DRIPS;
  const d = list.find((x) => x.id === page.id)!, near = list.find((x) => x.id === page.near)!;
  const home = ivPrice(d, "mobile"), clinic = ivPrice(d, "clinic");
  const img = dripImage(d, es);
  const root = es ? ES_IV : "/iv-therapy", url = dripHref(d.id, es);
  const related = [...new Set([page.near, ...NEEDS.filter((n) => n.ids.includes(page.id)).flatMap((n) => n.ids)])].filter((x) => x !== page.id).slice(0, 3).map((x) => list.find((y) => y.id === x)!);
  const groupText = groupQuoted(d)
    ? t(`For groups of ${IV_GROUP.min} or more we quote ${d.name} on WhatsApp.`, `Para grupos de ${IV_GROUP.min} o más, ${d.name} se cotiza por WhatsApp.`)
    : t(`From ${IV_GROUP.min} people at your hotel or villa: $${IV_GROUP.perPerson} USD per person, arranged on WhatsApp. Each person can choose a different drip.`, `Desde ${IV_GROUP.min} personas en tu hotel o villa: $${IV_GROUP.perPerson} USD por persona, por WhatsApp. Cada quien puede elegir un suero distinto.`);
  const faq = [
    {
      q: t(`How much is ${d.name} in Cabo?`, `¿Cuánto cuesta ${d.name} en Los Cabos?`),
      a: t(`$${home} USD per person at your hotel, villa or home, and $${clinic} in clinic in Cabo San Lucas, taxes included. ${groupText}`, `$${home} USD por persona en tu hotel, villa o casa y $${clinic} en clínica en Cabo San Lucas, impuestos incluidos. ${groupText}`),
    },
    ...(hasGlutathione(d) ? [{ q: t("Do I pay extra for the glutathione?", "¿El glutatión se cobra aparte?"), a: t(`No. It is one of the ingredients of ${d.name}, so it is included in the price.`, `No. Es uno de los ingredientes de ${d.name} y está incluido en el precio.`) }] : []),
    {
      q: t("Can you come to my hotel in San José del Cabo?", "¿Van a mi hotel en San José del Cabo?"),
      a: t("Yes, at the same price as in Cabo San Lucas and the Corridor. Each property decides how visitors come in; we coordinate access with you.", "Sí, al mismo precio que en Cabo San Lucas y el Corredor. Cada propiedad decide cómo entran las visitas; coordinamos el acceso contigo."),
    },
    {
      q: t("Is it right for everyone?", "¿Es para todas las personas?"),
      a: t("No. Our medical team reviews your health history before the session and decides whether the drip is suitable for you. Tell us about pregnancy, kidney or heart disease, allergies and the medicines you take.", "No. Nuestro equipo médico revisa tu historial antes de la sesión y decide si el suero es adecuado para ti. Dinos si hay embarazo, enfermedad del riñón o del corazón, alergias y qué medicamentos tomas."),
    },
  ];
  const steps = [
    [t("Book and pay", "Reserva y paga"), t(`Choose where, your preferred date and time, and pay by card. You get a folio.`, "Elige lugar, fecha y hora preferidas, y paga con tarjeta. Recibes un folio.")],
    [t("Assessment and time", "Valoración y hora"), t("Our medical team reviews your health history, and we confirm the nurse and the exact time with you on WhatsApp. If we cannot attend you, we refund 100%.", "Nuestro equipo médico revisa tu historial y confirmamos contigo por WhatsApp enfermería y la hora exacta. Si no podemos atenderte, te reembolsamos el 100%.")],
    [t("Your session", "Tu sesión"), t("A licensed nurse gives the IV and monitors you until it ends.", "Enfermería con licencia aplica el suero y te vigila hasta que termina.")],
  ];
  const areas = [
    ["Cabo San Lucas", t("Marina, Médano Beach, Pedregal and the hotels and villas around town.", "Marina, playa El Médano, Pedregal y los hoteles, villas y casas de la ciudad.")],
    [t("Tourist Corridor", "Corredor Turístico"), t("Resorts, villas and gated communities between both towns.", "Resorts, villas y privadas entre las dos ciudades.")],
    ["San José del Cabo", t("Hotel Zone, Historic District, homes and villas in town.", "Zona Hotelera, Centro Histórico, casas y villas.")],
  ];
  return (
    <div lang={es ? "es" : undefined}>
      <JsonLd data={[
        faqSchema(faq),
        {
          "@context": "https://schema.org", "@type": "Service", name: t(`${d.name} in Los Cabos`, `${d.name} en Los Cabos`), serviceType: t("IV therapy", "Sueroterapia"), description: c.desc, url: abs(url), ...(isPhoto(d.id) ? { image: abs(img.src) } : {}),
          provider: { "@id": orgId }, areaServed: ["Cabo San Lucas", "San José del Cabo", t("Tourist Corridor, Los Cabos", "Corredor Turístico, Los Cabos")],
          offers: [[t("At your hotel, villa or home", "En tu hotel, villa o casa"), home], [t("In clinic, Cabo San Lucas", "En clínica, Cabo San Lucas"), clinic]].map(([name, price]) => ({ "@type": "Offer", name, price: Number(price).toFixed(2), priceCurrency: "USD", url: abs(url) })),
        },
      ]} />
      <section className="bg-ivory">
        <div className="mx-auto max-w-6xl px-4 pb-10 md:pt-6">
          <div className="hidden md:block"><Breadcrumbs home={es ? { name: "Inicio", href: "/es" } : undefined} items={[{ name: t("IV therapy", "Sueros a domicilio"), href: root }, { name: d.short, href: url }]} /></div>
          <div className="md:hidden"><BackToCatalog id={d.id} root={root} label={t("All IVs", "Todos los sueros")} /></div>
          <BookingError />
          <div className="grid gap-4 md:mt-5 md:grid-cols-2 md:gap-12">
            <div className={`relative -mx-4 overflow-hidden bg-sand md:mx-0 md:rounded-3xl ${isPhoto(d.id) ? "aspect-square" : "aspect-[2/1] md:aspect-auto md:min-h-[34rem]"}`}>
              <Image src={img.src} alt={img.alt} fill priority sizes="(min-width: 1152px) 550px, (min-width: 768px) 50vw, 100vw" className={`object-cover ${isPhoto(d.id) ? "" : "object-[50%_30%]"}`} />
              {!isPhoto(d.id) && <p className="absolute bottom-2 right-2 rounded bg-white/75 px-1.5 py-0.5 text-[11px] text-slate-700">{t("Illustration", "Ilustración")}</p>}
            </div>
            <div className="md:self-center">
              <h1 className="font-extrabold tracking-tight"><span className="block text-3xl leading-[1.1] text-navy md:text-5xl">{d.short}</span><span className="sr-only">: </span><span className="mt-1.5 block font-sans text-base font-semibold tracking-normal text-brand-dark md:text-xl">{c.h1}</span></h1>
              <p className="mt-2 text-slate-700 md:text-lg">{d.tagline}</p>
              <p className="mb-4 mt-1 text-sm text-slate-600">{t("We come to you in Cabo San Lucas, the Tourist Corridor and San José del Cabo.", "Vamos a donde estás en Cabo San Lucas, el Corredor Turístico y San José del Cabo.")}</p>
              <DripBuy d={d} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        <section aria-labelledby="what">
          <div className="max-w-3xl">
            <h2 id="what" className="text-2xl font-bold tracking-tight">{t("What it includes", "Qué incluye")}</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{c.lead}</p>
            <ul className="mt-3 flex flex-wrap gap-2">{d.includes.split(/ \+ |, | y (?=complejo|antiinfl|magnesio|calcio|aminoá|zinc|B6|biotina|N-ace)/).map((x) => <li key={x} className="rounded-full bg-surface px-3.5 py-1.5 text-sm font-medium text-navy">{x.charAt(0).toUpperCase() + x.slice(1)}</li>)}</ul>
            <p className="mt-3 text-sm text-slate-600">{t("Medical assessment, the nurse and the supplies for the session are included in the price.", "La valoración médica, enfermería y el material de la sesión están incluidos en el precio.")}</p>
            <h2 className="mt-6 text-2xl font-bold tracking-tight">{t(`${d.short} or ${near.short}?`, `¿${d.short} o ${near.short}?`)}</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{c.diff} <Link href={dripHref(near.id, es)} className="font-semibold text-brand underline">{t(`See ${near.short}`, `Ver ${near.short}`)}</Link></p>
            {c.note && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">{c.note} {page.doctor && <Link href={es ? ES_DOCTOR : "/hotel-doctor-cabo"} className="font-semibold underline">{t("Doctor at your hotel", "Médico en tu hotel")}</Link>}</p>}
          </div>
        </section>

        <section aria-labelledby="price">
          <h2 id="price" className="text-2xl font-bold tracking-tight">{t("Where and how much", "Dónde y cuánto cuesta")}</h2>
          <dl className="mt-4 grid gap-3 md:grid-cols-3">
            {[[t("Hotel, villa or home", "Hotel, villa o casa"), `$${home} USD`, t("Per person, taxes included. A licensed nurse comes to you.", "Por persona, impuestos incluidos. Enfermería con licencia va a donde estás.")],
              [t("In clinic, Cabo San Lucas", "En clínica, Cabo San Lucas"), `$${clinic} USD`, t("Per person, taxes included. We confirm the address with your time.", "Por persona, impuestos incluidos. Confirmamos la dirección junto con tu hora.")],
              [t("Groups", "Grupos"), groupQuoted(d) ? t("By quote", "Por cotización") : `$${IV_GROUP.perPerson} USD`, groupText]].map(([a, p, x]) => (
              <div key={a} className="rounded-2xl border border-line bg-white p-4"><dt className="text-sm font-semibold text-slate-600">{a}</dt><dd><span className="text-xl font-bold text-navy">{p}</span><span className="mt-1 block text-sm leading-relaxed text-slate-600">{x}</span></dd></div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="next">
          <h2 id="next" className="text-2xl font-bold tracking-tight">{t("How the booking and the assessment work", "Cómo funcionan la reserva y la valoración")}</h2>
          <ol className="mt-4 grid gap-3 md:grid-cols-3">
            {steps.map(([a, x], i) => <li key={a} className="rounded-2xl bg-surface p-4"><p className="font-semibold"><span className="mr-2 text-brand">{i + 1}</span>{a}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{x}</p></li>)}
          </ol>
        </section>

        <section aria-labelledby="where">
          <h2 id="where" className="text-2xl font-bold tracking-tight">{t("Where we go", "A dónde vamos")}</h2>
          <ul className="mt-3 grid gap-3 md:grid-cols-3">
            {areas.map(([a, x]) => <li key={a} className="rounded-2xl border border-line bg-white p-4"><p className="font-semibold">{a}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{x}</p></li>)}
          </ul>
          <p className="mt-3 text-sm text-slate-600">{t("Same price in the three areas. Each property decides how visitors come in: we agree on the access with you. We are not affiliated with any hotel.", "El mismo precio en las tres zonas. Cada propiedad decide cómo entran las visitas: acordamos el acceso contigo. No estamos afiliados a ningún hotel.")}</p>
        </section>

        <section aria-labelledby="faq">
          <h2 id="faq" className="text-2xl font-bold tracking-tight">{t("Questions", "Preguntas")}</h2>
          <div className="mt-3 divide-y divide-slate-200 border-y border-line">
            {faq.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-600">{t("Not for emergencies: call 911.", "No es para emergencias: llama al 911.")} <a href={waHref(es ? WA_ES.iv : WA.iv)} target="_blank" rel="noopener" className="font-semibold text-brand underline">{t("Ask on WhatsApp", "Pregunta por WhatsApp")}</a></p>
        </section>

        <nav aria-labelledby="more">
          <h2 id="more" className="text-xl font-bold tracking-tight">{t("Other drips", "Otros sueros")}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((x) => ivPageOf(x.id) && <li key={x.id}><Link href={dripHref(x.id, es)} className="block h-full rounded-2xl border border-line bg-white p-4 hover:border-brand"><span className="flex justify-between gap-3 font-semibold"><span>{x.short}</span><span>${ivPrice(x, "mobile")}</span></span><span className="mt-1 block text-sm text-slate-600">{x.tagline}</span></Link></li>)}
          </ul>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold"><Link href={`${root}#drips`} className="text-brand underline">{t("All IVs", "Todos los sueros")}</Link><Link href={es ? ES_CONSULT : "/doctor-consultation"} className="text-brand underline">{t("See a doctor", "Ver a un médico")}</Link></p>
        </nav>
      </div>
    </div>
  );
}
