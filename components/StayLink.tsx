"use client";

import Link from "next/link";
import { saveStay, type Stay } from "@/lib/stay";

/** A link that first remembers where the guest is staying (lib/stay), so the next form is already filled in. */
export function StayLink({ stay, href, className, children }: { stay: Stay; href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={className} onClick={() => saveStay(stay)}>
      {children}
    </Link>
  );
}
