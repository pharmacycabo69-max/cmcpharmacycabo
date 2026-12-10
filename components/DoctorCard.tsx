import Image from "next/image";
import { DOCTOR } from "@/lib/team";

/** The doctor's real portrait, name and published credentials (lib/team.ts), next to the booking button. */
export function DoctorCard({ es = false, className = "" }: { es?: boolean; className?: string }) {
  return (
    <div className={`flex items-center gap-3.5 rounded-2xl border border-line bg-white p-3 ${className}`}>
      {/* Square crop from the top: the lower band of the file carries small text that cannot be read at this size */}
      <Image src={DOCTOR.photo} alt={es ? `${DOCTOR.name}, médico de ${DOCTOR.clinic}` : `${DOCTOR.name}, physician at ${DOCTOR.clinic}`} width={720} height={900} sizes="96px" loading="eager" className="h-24 w-24 shrink-0 rounded-xl object-cover object-top" />
      <div className="min-w-0 text-sm leading-snug">
        <p className="font-semibold text-navy">{DOCTOR.name}</p>
        <p className="text-slate-600">{es ? "Médico Cirujano y Partero, IPN" : "Physician and Surgeon, IPN"}</p>
        <p className="text-slate-600">{es ? `Cédula ${DOCTOR.license} · español e inglés` : `Mexican license ${DOCTOR.license} · English & Spanish`}</p>
        <p className="mt-1 text-xs text-slate-500">{es ? "Al confirmar tu hora te decimos qué médico te atiende." : "We tell you which doctor will see you when we confirm your time."}</p>
      </div>
    </div>
  );
}
