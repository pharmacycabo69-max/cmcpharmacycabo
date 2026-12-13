"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { trackOnce, type TrackParams } from "@/lib/track";

/**
 * Button + native <dialog> (focus trap, Esc, backdrop) deep-linked by #<hashId>.
 * Opening writes the hash into the current history entry, so coming back from Stripe (browser back or cancel)
 * reopens the same booking with what the client chose (the wizards keep a draft in sessionStorage).
 */
export function HashDialog({ hashId, label, className, ariaLabel, track: trackParams, children }: {
  hashId: string; label: ReactNode; className: string; ariaLabel: string; track?: TrackParams;
  children: (close: () => void) => ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const showRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = ref.current;
    const show = () => {
      if (!el || el.open) return;
      setOpen(true); el.showModal(); el.scrollTop = 0; document.body.style.overflow = "hidden";
      if (location.hash !== `#${hashId}`) history.replaceState(history.state, "", `${location.pathname}${location.search}#${hashId}`);
      if (trackParams) trackOnce(`begin-${trackParams.service ?? hashId}`, "begin_booking", trackParams); // once per service and tab: coming back from Stripe is the same booking
    };
    showRef.current = show;
    const onClose = () => {
      setOpen(false); document.body.style.overflow = "";
      // "?cancelled=1" / "?error=" belong to the booking just closed: another one must not start with that notice
      const q = new URLSearchParams(location.search);
      q.delete("cancelled"); q.delete("error");
      if (location.hash === `#${hashId}`) history.replaceState(history.state, "", location.pathname + (q.size ? `?${q}` : ""));
    };
    // another booking deep link (#book-…) while this one is open: one booking at a time, never two stacked
    const onHash = () => { if (location.hash === `#${hashId}`) show(); else if (el?.open && location.hash.startsWith("#book-")) el.close(); };
    el?.addEventListener("close", onClose);
    window.addEventListener("hashchange", onHash);
    onHash(); // deep link: /page#<hashId>
    return () => { el?.removeEventListener("close", onClose); window.removeEventListener("hashchange", onHash); document.body.style.overflow = ""; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hashId]);

  // once the wizard is rendered: start at the top and put the keyboard focus on its first control (the Close button)
  useEffect(() => {
    if (!open) return;
    const el = ref.current;
    const id = setTimeout(() => { el?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }); el?.scrollTo({ top: 0 }); }, 50);
    return () => clearTimeout(id);
  }, [open]);

  const close = () => (document.getElementById(`dlg-${hashId}`) as HTMLDialogElement | null)?.close();
  return (
    <>
      <button type="button" onClick={() => showRef.current()} className={className} aria-haspopup="dialog">{label}</button>
      <dialog
        ref={ref}
        id={`dlg-${hashId}`}
        aria-label={ariaLabel}
        onClick={(e) => { if (e.target === ref.current) close(); }} // click on the backdrop
        className="m-auto max-h-[94vh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/60 max-sm:mb-0 max-sm:mt-auto max-sm:max-h-[92dvh] max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
      >
        {open && children(close)}
      </dialog>
    </>
  );
}
