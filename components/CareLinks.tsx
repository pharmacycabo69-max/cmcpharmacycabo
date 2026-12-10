import Link from "next/link";
import { IconBox, IconDrip, IconStethoscope } from "@/components/Icons";
import { IV_DRIPS, ivPrice } from "@/lib/ivtherapy";
import { SITE } from "@/lib/site";
import { MEDICAL_PRICES } from "@/lib/team";

/** Compact strip on product pages: most visitors from Google land there and never see the services. */
export function CareLinks() {
  const iv = ivPrice(IV_DRIPS.find((d) => d.id === "hydration-boost") ?? IV_DRIPS[0], "mobile");
  const items = [
    { href: "/iv-therapy", icon: IconDrip, t: "Mobile IV therapy", d: `A licensed nurse comes to you, from $${iv} per person` },
    { href: "/hotel-doctor-cabo", icon: IconStethoscope, t: "English-speaking doctor", d: `At your hotel $${MEDICAL_PRICES.hotel} · by video $${MEDICAL_PRICES.video}` },
    { href: "/delivery-areas", icon: IconBox, t: "Hotels we deliver to", d: `${SITE.deliveryHours.label} · free from $${SITE.freeDeliveryFrom}` },
  ];
  return (
    <section className="mt-14" aria-labelledby="care-links">
      <h2 id="care-links" className="text-xl font-semibold text-navy">Also at your hotel or villa in Los Cabos</h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="card card-hover group flex h-full items-center gap-4 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><i.icon className="h-5 w-5" /></span>
              <span className="min-w-0"><span className="block font-semibold text-navy group-hover:text-brand">{i.t}</span><span className="block text-sm text-slate-600">{i.d}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
