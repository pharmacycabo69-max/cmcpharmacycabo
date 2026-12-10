import Link from "next/link";
import { TrackOnLoad } from "@/components/TrackOnLoad";
import { zoneLabel } from "@/lib/booking";
import { dlabel, money, tlabel } from "@/lib/cabotime";
import { tr } from "@/lib/lang";
import { VISIT_POLICY } from "@/lib/policy";
import { SITE } from "@/lib/site";
import { getStripe } from "@/lib/stripe";
import { waHref } from "@/lib/whatsapp";

/**
 * What the client sees after Stripe Checkout (doctor and IV). It says exactly what is settled (the payment, read from
 * Stripe on the server) and what is not yet (the professional and the time). The paid conversion is counted only here,
 * after Stripe says "paid", once per payment.
 */
export async function PaidSummary({ sessionId, es }: { sessionId?: string; es: boolean }) {
  let m: Record<string, string> = {};
  let total = 0, ours = false;
  const stripe = getStripe();
  if (stripe && sessionId?.startsWith("cs_")) {
    try {
      const s = await stripe.checkout.sessions.retrieve(sessionId);
      m = (s.metadata ?? {}) as Record<string, string>;
      ours = s.payment_status === "paid" && m.brand === "cmc" && !!m.folio;
      total = (s.amount_total ?? 0) / 100;
    } catch { /* invalid id, or the API key can't read sessions */ }
  }
  const t = (en: string, sp: string) => (es ? sp : en);
  const iv = m.kind === "iv", home = m.service === "home-visit", video = m.service === "video", mobile = home || m.service === "iv";
  const service = iv ? t(m.service === "iv" ? "Mobile IV therapy" : "IV therapy in clinic", m.service === "iv" ? "Suero a domicilio" : "Suero en clínica")
    : home ? t("Doctor visit", "Visita médica") : video ? t("Video consultation", "Videoconsulta") : t("Clinic visit", "Consulta en clínica");
  const [date = "", time = ""] = (m.appt ?? "").split(" ");
  const when = /^\d{4}-\d{2}-\d{2}$/.test(date) && time ? `${dlabel(date, es)}, ${tlabel(time, es)} (Los Cabos)` : "";
  const who = iv ? t("the nurse", "enfermería") : t("the doctor", "el médico");
  const rest = mobile ? t(", the exact time and how to enter your hotel or property", ", la hora exacta y cómo entrar a tu hotel o propiedad") : video ? t(", the exact time and how to join the video call", ", la hora exacta y cómo entrar a la videollamada") : t(" and the exact time", " y la hora exacta");
  const steps: [string, string, boolean][] = [
    [t("Payment received", "Pago recibido"), `${money(total)} USD · ${t("folio", "folio")} ${m.folio}. ${t("Stripe emailed you the receipt.", "Stripe te envió el recibo por correo.")}`, true],
    [t("We confirm your appointment", "Confirmamos tu cita"), t(`We write to you on WhatsApp or call you to confirm ${who}${rest}. We may agree another time with you.`, `Te escribimos por WhatsApp o te llamamos para confirmar ${who}${rest}. Podemos acordar otra hora contigo.`), false],
    [t("Appointment confirmed", "Cita confirmada"), t("Your appointment is confirmed when we agree the time with you. If we cannot attend you, we refund 100%.", "Tu cita queda confirmada cuando acordamos la hora contigo. Si no podemos atenderte, te reembolsamos el 100%."), false],
  ];
  const rows: [string, string][] = [
    [t("Service", "Servicio"), service], ...(m.zone ? [[t("Area", "Zona"), tr(es ? "es" : "en", zoneLabel(m.zone))] as [string, string]] : []),
    ...(when ? [[t("Requested time", "Hora solicitada"), when] as [string, string]] : []),
    ...(Number(m.people) > 1 ? [[t("People", "Personas"), m.people] as [string, string]] : []),
  ];
  return (
    <div lang={es ? "es" : undefined} className="mx-auto max-w-xl px-4 py-12">
      {ours && <TrackOnLoad event="medical_payment_confirmed" onceKey={`paid-${m.folio}`} params={{ service: m.service, zone: m.zone, modality: mobile ? "mobile" : video ? "" : "clinic", value: total, transaction_id: m.folio }} clear={iv ? ["cmc_iv_booking", "cmc_iv_start"] : ["cmc_doctor_booking"]} />}
      <h1 className="font-display text-3xl font-bold text-navy">{ours ? t("Payment received. Thank you!", "Recibimos tu pago. ¡Gracias!") : t("Thanks for your booking", "Gracias por tu reserva")}</h1>
      <p className="mt-3 text-slate-700"><strong>{ours ? t("Your time is not confirmed yet.", "Tu hora aún no está confirmada.") : t("We’re confirming your payment.", "Estamos confirmando tu pago.")}</strong> {ours ? t("We confirm it with you next.", "Ahora la confirmamos contigo.") : t("Nothing is confirmed until the payment is received.", "Nada queda confirmado hasta recibirlo.")}</p>
      {ours && (
        <>
          <dl className="mt-6 rounded-xl bg-surface p-4 text-sm">
            {rows.map(([a, b]) => <div key={a} className="flex justify-between gap-4 py-1"><dt className="text-slate-500">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>)}
          </dl>
          <ol className="card mt-5 p-6">
            {steps.map(([a, d, done], i) => (
              <li key={a} className="relative flex gap-4 pb-6 last:pb-0">
                {i < steps.length - 1 && <span aria-hidden className="absolute left-[11px] top-7 h-[calc(100%-1.75rem)] w-px bg-line" />}
                <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-brand text-white" : "border border-line bg-white text-navy/60"}`}>{done ? "✓" : i + 1}</span>
                <div><p className="font-semibold text-navy">{a}<span className="sr-only"> ({done ? t("done", "listo") : t("pending", "pendiente")})</span></p><p className="text-sm text-slate-600">{d}</p></div>
              </li>
            ))}
          </ol>
          {home && <p className="mt-4 text-sm text-slate-600">{tr(es ? "es" : "en", VISIT_POLICY)}</p>}
        </>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={waHref(`${t("Hi! About my booking", "¡Hola! Sobre mi reserva")} ${ours ? m.folio : ""}`.trim())} target="_blank" rel="noopener" className="btn btn-wa">WhatsApp {SITE.whatsappDisplay}</a>
        <Link href={es ? "/es" : "/"} className="btn btn-outline">{t("Back home", "Volver al inicio")}</Link>
      </div>
    </div>
  );
}
