"use client";

import type { ReactNode } from "react";
import { BookingWizard } from "@/components/BookingWizard";
import { HashDialog } from "@/components/HashDialog";
import { useT } from "@/lib/use-t";

/** "Book this drip" button + the drip's own booking modal, deep-linked by #book-<id>. */
export function BookDripButton({ id, label = "Book this drip", className = "btn btn-primary" }: { id: string; label?: ReactNode; className?: string }) {
  const { t } = useT();
  return (
    <HashDialog hashId={`book-${id}`} label={label === "Book this drip" ? t("Book this drip") : label} className={className} ariaLabel={t("Book IV therapy online")} track={{ service: "iv" }}>
      {(close) => <BookingWizard drip={id} onClose={close} />}
    </HashDialog>
  );
}
