"use client";

import { BookingWizard } from "@/components/BookingWizard";
import { HashDialog } from "@/components/HashDialog";

/** "Book this drip" button + the drip's own booking modal, deep-linked by #book-<id>. */
export function BookDripButton({ id, label = "Book this drip", className = "btn btn-primary" }: { id: string; label?: string; className?: string }) {
  return (
    <HashDialog hashId={`book-${id}`} label={label} className={className} ariaLabel="Book IV therapy online" track={{ service: "iv" }}>
      {(close) => <BookingWizard drip={id} onClose={close} />}
    </HashDialog>
  );
}
