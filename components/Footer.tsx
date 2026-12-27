"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { ES_CONSULT, ES_DOCTOR, ES_IV, otherLang } from "@/lib/lang";
import { SITE } from "@/lib/site";
import { useT } from "@/lib/use-t";

export function Footer() {
  const { es } = useT();
  const other = otherLang(usePathname() ?? "/"); // the same page in the other language
  const s = (en: string, sp: string) => (es ? sp : en);
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 bg-navy-deep pb-20 text-white/70 lg:pb-0">
      <div className="mx-auto grid max-w-[73.75rem] gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 font-display text-lg font-bold text-white"><LogoMark className="h-8 w-8" />{SITE.name}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{s("The delivery and concierge service of ", "El servicio a domicilio de ")}<Link href="/locations" className="text-white underline-offset-2 hover:underline">{SITE.parent}</Link>{s(": English-speaking pharmacists and doctors for visitors and residents of Cabo San Lucas, San José del Cabo and the Corridor.", ": farmacéuticos y médicos que hablan español e inglés, para visitantes y residentes de Cabo San Lucas, San José del Cabo y el Corredor.")}</p>
          <dl className="mt-5 space-y-1.5 text-sm">
            <div className="flex gap-2"><dt className="text-white/50">{s("Delivery", "Entregas")}</dt><dd>{es ? "8 am – 11:30 pm, todos los días" : SITE.deliveryHours.label}</dd></div>
            <div className="flex gap-2"><dt className="text-white/50">WhatsApp</dt><dd><a href={SITE.whatsapp} className="text-white">{SITE.whatsappDisplay}</a></dd></div>
            <div className="flex gap-2"><dt className="text-white/50">{s("Phone", "Teléfono")}</dt><dd><a href={SITE.tel} className="text-white">{SITE.phone}</a></dd></div>
            <div className="flex gap-2"><dt className="text-white/50">{s("Emergencies & complaints", "Emergencias y quejas")}</dt><dd><a href={SITE.helpTel} className="text-white">{SITE.helpPhone}</a></dd></div>
          </dl>
          <address className="mt-4 text-sm not-italic leading-relaxed text-white/60">{es ? SITE.street.replace(" between ", " entre ").replace(" and ", " y ") : SITE.street}, {SITE.postalCode} {SITE.locality}, B.C.S., {s("Mexico", "México")}</address>
        </div>
        {es ? (
          <>
            <FooterCol title="Atención médica" links={[[ES_CONSULT, "Consulta médica"], [ES_DOCTOR, "Médico a domicilio"], [ES_IV, "Sueros a domicilio"], ["/lab-tests-imaging", "Laboratorio e imagen"], ["/aesthetic-medicine", "Medicina estética"], ["/international-insurance", "Seguro de viaje"]]} />
            <FooterCol title="Farmacia" links={[["/shop", "Catálogo"], ["/request", "Mi solicitud"], ["/price-list", "Lista de precios"], ["/prescription-requirements", "Recetas en México"], ["/delivery-areas", "Hoteles y zonas de entrega"], ["/for-concierges", "Para hoteles y concierges"]]} />
            <FooterCol title="CMC" links={[["/locations", "Nuestras farmacias"], ["/about-us-pharmacy-delivery", "Quiénes somos"], ["/blog", "Guías de salud para viajeros"], ["/faq", "Preguntas frecuentes"], ["/contact-us", "Contacto"], [other, "English"]]} />
          </>
        ) : (
          <>
            <FooterCol title="Care" links={[["/doctor-consultation", "Doctor consultation"], ["/hotel-doctor-cabo", "Doctor at your hotel"], ["/iv-therapy", "IV therapy"], ["/lab-tests-imaging", "Lab tests & imaging"], ["/aesthetic-medicine", "Aesthetic medicine"], ["/international-insurance", "International insurance"]]} />
            <FooterCol title="Pharmacy" links={[["/pharmacy-delivery-cabo-san-lucas", "Pharmacy delivery"], ["/shop", "Shop the catalog"], ["/request", "My request"], ["/price-list", "Price list"], ["/prescription-requirements", "Prescriptions in Mexico"], ["/delivery-areas", "Hotels & delivery areas"], ["/for-concierges", "For hotels & concierges"]]} />
            <FooterCol title="Company" links={[["/locations", "Our pharmacies"], ["/about-us-pharmacy-delivery", "About us"], ["/blog", "Travel health guides"], ["/faq", "FAQ"], ["/contact-us", "Contact"], [other, "Español"]]} />
          </>
        )}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[73.75rem] flex-col gap-2 px-4 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© <span suppressHydrationWarning>{year}</span> {SITE.name}. {s("We are not an emergency service: in an emergency, call ", "No somos un servicio de urgencias: en una emergencia, llama al ")}<a href="tel:911" className="font-semibold text-white">911</a>.</p>
          <p className="flex gap-4"><Link href="/privacy-policy" className="hover:text-white">{s("Privacy policy", "Aviso de privacidad")}</Link><Link href="/returns-and-refunds" className="hover:text-white">{s("Returns & refunds", "Devoluciones y reembolsos")}</Link></p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-white">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map(([href, label]) => <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>)}
      </ul>
    </div>
  );
}
