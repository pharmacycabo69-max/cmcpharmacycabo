import type { Metadata } from "next";
import Link from "next/link";
import { getStripe } from "@/lib/stripe";
import { IV } from "@/lib/ivtherapy";
import { TrackOnLoad } from "@/components/TrackOnLoad";

export const metadata: Metadata = { title: "Booking received", robots: { index: false, follow: false } };

export default async function Success({ searchParams }: { searchParams: Promise<{ session_id?: string; lang?: string }> }) {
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
  return (
    <div lang={es ? "es" : undefined} className="mx-auto max-w-xl px-4 py-20 text-center">
      {paid && m.brand === "cmc" && m.folio && <TrackOnLoad event="medical_payment_confirmed" onceKey={`paid-${session_id}`} params={{ service: "iv", zone: m.zone, modality: "mobile", value: total, transaction_id: m.folio }} clear={["cmc_iv_booking"]} />}
      <h1 className="text-3xl font-bold">{es ? (paid ? "Recibimos tu pago. ¡Gracias!" : "Gracias por tu reserva") : paid ? "Payment received. Thank you!" : "Thanks for your booking"}</h1>
      <p className="mt-4 text-slate-600">
        {es ? <>{paid && m.folio ? `Tu reserva ${m.folio} está pagada. ` : "Estamos confirmando tu pago. Nada queda confirmado hasta recibirlo. "}Ahora nuestro equipo confirma contigo enfermería y la hora exacta por WhatsApp o teléfono: en ese momento tu cita queda confirmada. Si no podemos atenderte, te reembolsamos el 100%. Stripe te envió el recibo por correo.</> : <>
        {paid && m.folio ? `Your booking ${m.folio} is paid. ` : "We’re confirming your payment. Nothing is confirmed until the payment is received. "}
        Next, our team confirms the nurse and the exact time with you by WhatsApp or phone: your appointment is confirmed at that moment. If we cannot attend you, we refund 100%. Stripe sent the receipt to your email.</>}
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <a href={`https://wa.me/${IV.whatsapp}`} className="btn btn-primary">WhatsApp {IV.phoneDisplay}</a>
        <Link href={es ? "/es" : "/"} className="btn btn-outline">{es ? "Volver al inicio" : "Back home"}</Link>
      </div>
    </div>
  );
}
