import Image from "next/image";
import type { ReactNode } from "react";
import { photo } from "@/components/PageBanner";

/** Service cover: a horizontal photo over the text on phones (so price, button and catalog stay close), split in two on desktop. */
export function Cover({ which, alt, position = "object-[50%_60%]", overlay, children }: { which: "bay" | "arco"; alt: string; position?: string; overlay?: ReactNode; children: ReactNode }) {
  const p = photo(which);
  return (
    <section className="bg-ivory lg:grid lg:grid-cols-2">
      <div className="relative h-36 sm:h-56 lg:order-2 lg:h-auto lg:min-h-[32rem]">
        <Image src={p.src} alt={alt} fill priority quality={60} sizes="(min-width: 1024px) 50vw, 100vw" className={`object-cover ${position}`} />
        {overlay && <div className="absolute inset-x-8 bottom-8 hidden lg:block">{overlay}</div>}
      </div>
      <div className="px-4 pb-3 pt-4 sm:pb-8 lg:order-1 lg:flex lg:flex-col lg:justify-center lg:py-14 lg:pl-[max(1rem,calc((100vw-76rem)/2+1rem))] lg:pr-12">{children}</div>
    </section>
  );
}
