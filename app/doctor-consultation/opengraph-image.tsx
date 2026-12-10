import { MEDICAL_PRICES as P } from "@/lib/team";
import { ogImage } from "@/lib/og";

export const alt = "English-speaking doctor in Cabo San Lucas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return ogImage(alt, `Hotel $${P.hotel} · Video $${P.video} · Clinic $${P.clinic} USD`);
}
