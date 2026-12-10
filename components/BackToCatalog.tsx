"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { seenDrip } from "@/lib/ivstart";

/** Quiet link from a drip's page to the catalog: back to the same card and filter if the client came from there. */
export function BackToCatalog({ id, root, label }: { id: string; root: string; label: string }) {
  const router = useRouter();
  return (
    <Link href={`${root}#drips`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand"
      onClick={(e) => { if (seenDrip() === id && !e.metaKey && !e.ctrlKey) { e.preventDefault(); router.push(`${root}#iv-${id}`); } }}>
      <span aria-hidden>←</span>{label}
    </Link>
  );
}
