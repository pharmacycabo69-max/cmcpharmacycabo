import { ivPageBySlug } from "@/lib/ivpages";
import { getDrip, ivPrice } from "@/lib/ivtherapy";
import { ogImage } from "@/lib/og";

export const alt = "Sueros a domicilio en Los Cabos, CMC Pharmacy Cabo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ drip: string }> }) {
  const p = ivPageBySlug((await params).drip), d = p && getDrip(p.id);
  return ogImage(p && d ? `${d.short}: ${p.es.h1}` : alt, d ? `$${ivPrice(d, "mobile")} USD por persona en tu hotel, villa o casa` : "");
}
