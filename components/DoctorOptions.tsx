import { BookDoctorButton } from "@/components/BookDoctorButton";
import { MEDICAL_PRICES } from "@/lib/team";

/** Hotel visit, video or clinic, side by side: on a phone the three fit on one screen. Each button opens its own booking. */
export function DoctorOptions({ from, videoPay, es = false }: { from: string; videoPay: boolean; es?: boolean }) {
  const P = MEDICAL_PRICES;
  const items = es ? [
    { id: "home-visit", t: "En tu hotel o villa", d: "El médico va a donde estás, en Cabo San Lucas, San José del Cabo y el Corredor.", p: P.hotel, cta: "Reservar visita a hotel" },
    { id: "video", t: "Videoconsulta", d: "Desde tu teléfono o computadora. Sin exploración física.", p: P.video, cta: videoPay ? "Reservar videoconsulta" : "Solicitar videoconsulta" },
    { id: "clinic-visit", t: "En la clínica", d: "Con exploración física, en Cabo Walk-In Clinic, Centro de Cabo San Lucas.", p: P.clinic, cta: "Reservar en clínica" },
  ] as const : [
    { id: "home-visit", t: "At your hotel or villa", d: "The doctor comes to you in Cabo San Lucas, San José del Cabo and the Corridor.", p: P.hotel, cta: "Book a hotel doctor" },
    { id: "video", t: "Video consultation", d: "From your phone or laptop. No physical exam.", p: P.video, cta: videoPay ? "Book a video visit" : "Request a video visit" },
    { id: "clinic-visit", t: "At the clinic", d: "With a physical exam, at Cabo Walk-In Clinic in Centro, Cabo San Lucas.", p: P.clinic, cta: "Book a clinic visit" },
  ] as const;
  return (
    <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
      {items.map((o) => (
        <li key={o.id} className="flex flex-col rounded-2xl border border-line bg-white p-4 shadow-sm md:p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold leading-tight">{o.t}</h2>
            <p className="whitespace-nowrap text-2xl font-extrabold text-brand">${o.p} <span className="text-xs font-medium text-slate-500">USD</span></p>
          </div>
          <p className="mb-3 mt-1 text-sm leading-snug text-slate-600">{o.d}</p>
          <BookDoctorButton service={o.id} label={o.cta} className={`btn mt-auto w-full justify-center ${o.id === "home-visit" ? "btn-primary" : "btn-outline"}`} from={from} videoPay={videoPay} />
        </li>
      ))}
    </ul>
  );
}
