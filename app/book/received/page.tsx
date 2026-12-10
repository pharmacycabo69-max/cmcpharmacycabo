import type { Metadata } from "next";
import Link from "next/link";
import { DOCTOR_SERVICES, isDoctorService, videoPaymentsEnabled } from "@/lib/booking";
import { FOLIO_RE } from "@/lib/paylink";
import { SITE } from "@/lib/site";
import { tr } from "@/lib/lang";
import { waHref } from "@/lib/whatsapp";
import { TrackOnLoad } from "@/components/TrackOnLoad";

export const metadata: Metadata = { title: "Booking request received", robots: { index: false, follow: false } };

/** Shown after /api/book/request: the request is received, nothing is charged, the appointment is not confirmed yet. */
export default async function Received({ searchParams }: { searchParams: Promise<{ f?: string; s?: string; z?: string; lang?: string }> }) {
  const { f = "", s = "", z = "", lang } = await searchParams;
  const es = lang === "es";
  const folio = FOLIO_RE.test(f) ? f : "";
  const service = isDoctorService(s) ? DOCTOR_SERVICES[s].short : s === "iv-clinic" ? "IV therapy in clinic" : "Booking";
  const cardLink = s !== "video" || videoPaymentsEnabled();
  const wa = waHref(`${es ? "¡Hola! Sobre mi solicitud" : "Hi! About my booking request"} ${folio || ""}`.trim());
  const steps: [string, string, boolean][] = es ? [
    ["Solicitud recibida", folio ? `Folio ${folio}. No se ha cobrado nada.` : "No se ha cobrado nada.", true],
    ["Confirmamos disponibilidad y hora", "Te escribimos por WhatsApp o te llamamos para acordar la hora exacta (hora de Los Cabos).", false],
    cardLink
      ? ["Pagas el 100% con un enlace seguro", "Te enviamos un enlace de Stripe para pagar con tarjeta el servicio confirmado (USD, impuestos incluidos).", false]
      : ["Pago", "Te decimos cómo pagar la consulta confirmada.", false],
    ["Cita confirmada", "Tu cita queda confirmada en cuanto recibimos el pago.", false],
  ] : [
    ["Request received", folio ? `Folio ${folio}. Nothing has been charged.` : "Nothing has been charged.", true],
    ["We confirm availability and the time", "Our team writes to you on WhatsApp or by phone to agree the exact time (Cabo time) and, for visits, the access to your room or property.", false],
    cardLink
      ? ["You pay 100% with a secure link", "We send you a Stripe card payment link for the confirmed service (USD, taxes included).", false]
      : ["Payment", "We tell you how to pay for the confirmed consultation.", false],
    ["Appointment confirmed", `Your appointment is confirmed as soon as the payment is received.${cardLink ? " Stripe emails you the receipt." : ""}`, false],
  ];
  return (
    <div lang={es ? "es" : undefined} className="mx-auto max-w-xl px-4 py-14">
      {folio && <TrackOnLoad event="booking_request_sent" onceKey={`req-${folio}`} params={{ service: s, zone: z, transaction_id: folio }} clear={["cmc_doctor_booking", "cmc_iv_booking"]} />}
      <p className="eyebrow">{tr(es ? "es" : "en", service)}</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-navy">{es ? "Solicitud recibida" : "Request received"}</h1>
      <p className="mt-3 text-slate-600">{es ? <><strong>Tu cita aún no está confirmada.</strong> Te respondemos lo antes posible dentro del horario de servicio. En una emergencia, llama al 911.</> : <><strong>Your appointment is not confirmed yet.</strong> We reply as soon as possible during service hours. For an emergency, call 911.</>}</p>
      <ol className="card mt-8 p-6">
        {steps.map(([t, d, done], i) => (
          <li key={t} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden className="absolute left-[11px] top-7 h-[calc(100%-1.75rem)] w-px bg-line" />}
            <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-brand text-white" : "border border-line bg-white text-navy/40"}`}>{done ? "✓" : i + 1}</span>
            <div><p className={`font-semibold ${done ? "text-navy" : "text-navy/70"}`}>{t}<span className="sr-only">{done ? " (done)" : " (pending)"}</span></p><p className="text-sm text-slate-500">{d}</p></div>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={wa} target="_blank" rel="noopener" className="btn btn-wa">{es ? "¿Dudas?" : "Questions?"} WhatsApp {SITE.whatsappDisplay}</a>
        <Link href={es ? "/es" : "/"} className="btn btn-outline">{es ? "Volver al inicio" : "Back home"}</Link>
      </div>
    </div>
  );
}
