"use client";

import type { ReactNode } from "react";
import { DoctorWizard } from "@/components/DoctorWizard";
import { HashDialog } from "@/components/HashDialog";
import type { DoctorServiceId } from "@/lib/booking";
import { useT } from "@/lib/use-t";

/** Primary doctor booking CTA: opens the request wizard with the service preselected (deep link #book-<service>). */
export function BookDoctorButton({ service, label, className = "btn btn-primary", from, videoPay }: {
  service: DoctorServiceId; label: ReactNode; className?: string; from?: string; videoPay: boolean;
}) {
  const { t } = useT();
  return (
    <HashDialog hashId={`book-${service}`} label={label} className={className} ariaLabel={t("Book a doctor online")} track={{ service }}>
      {(close) => <DoctorWizard service={service} from={from} videoPay={videoPay} onClose={close} />}
    </HashDialog>
  );
}
