import type { Metadata } from "next";
import Link from "next/link";
import { getStripe } from "@/lib/stripe";
import { SITE } from "@/lib/site";
import { waHref } from "@/lib/whatsapp";
import { TrackOnLoad } from "@/components/TrackOnLoad";

export const metadata: Metadata = { title: "Booking received", robots: { index: false, follow: false } };

/** Return page after a doctor or in-clinic IV booking paid at /api/book/request (Stripe Checkout). */
export default async function Paid({ searchParams }: { searchParams: Promise<{ session_id?: string; lang?: string }> }) {
  const { session_id, lang } = await searchParams;
  const es = lang === "es";
  let paid = false;
  let m: Record<string, string> = {};
  let total = 0;
  const stripe = getStripe();
  if (stripe && session_id?.startsWith("cs_")) {
    try {
      const s = await stripe.checkout.sessions.retrieve(session_id);
      paid = s.payment_status === "paid";
      m = (s.metadata ?? {}) as Record<string, string>;
      total = (s.amount_total ?? 0) / 100;
    } catch { /* invalid id, or the API key can't read sessions */ }
  }
  const ours = paid && m.brand === "cmc" && !!m.folio;
  const who = m.kind === "iv" ? "the nurse" : "the doctor";
  const wa = waHref(`${es ? "¡Hola! Sobre mi reserva" : "Hi! About my booking"} ${ours ? m.folio : ""}`.trim());
  return (
    <div lang={es ? "es" : undefined} className="mx-auto max-w-xl px-4 py-20 text-center">
      {ours && <TrackOnLoad event="medical_payment_confirmed" onceKey={`paid-${session_id}`} params={{ service: m.service, zone: m.zone, modality: m.service === "home-visit" ? "mobile" : "clinic", value: total, transaction_id: m.folio }} clear={["cmc_doctor_booking", "cmc_iv_booking"]} />}
      <h1 className="text-3xl font-bold">{es ? (ours ? "Recibimos tu pago. ¡Gracias!" : "Gracias por tu reserva") : ours ? "Payment received. Thank you!" : "Thanks for your booking"}</h1>
      <p className="mt-4 text-slate-600">
        {es ? <>{ours ? `Tu reserva ${m.folio} está pagada. ` : "Estamos confirmando tu pago. Nada queda confirmado hasta recibirlo. "}Ahora nuestro equipo confirma contigo {m.kind === "iv" ? "enfermería" : "el médico"} y la hora exacta por WhatsApp o teléfono: en ese momento tu cita queda confirmada. Si no podemos atenderte, te reembolsamos el 100%. Stripe te envió el recibo por correo.</> : <>
        {ours ? `Your booking ${m.folio} is paid. ` : "We’re confirming your payment. Nothing is confirmed until the payment is received. "}
        Next, our team confirms {who} and the exact time with you by WhatsApp or phone: your appointment is confirmed at that moment. If we cannot attend you, we refund 100%. Stripe sent the receipt to your email.</>}
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <a href={wa} target="_blank" rel="noopener" className="btn btn-primary">WhatsApp {SITE.whatsappDisplay}</a>
        <Link href={es ? "/es" : "/"} className="btn btn-outline">{es ? "Volver al inicio" : "Back home"}</Link>
      </div>
    </div>
  );
}
