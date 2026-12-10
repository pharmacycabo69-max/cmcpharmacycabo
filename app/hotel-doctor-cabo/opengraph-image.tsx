import { MEDICAL_PRICES as P } from "@/lib/team";
import { ogImage } from "@/lib/og";

export const alt = "English-speaking doctor at your hotel in Cabo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return ogImage(alt, `$${P.hotel} USD per visit · Cabo San Lucas · San José del Cabo`);
}
