import { IV_DRIPS, ivPrice } from "@/lib/ivtherapy";
import { ogImage } from "@/lib/og";

export const alt = "Mobile IV therapy at your hotel or villa in Los Cabos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return ogImage(alt, `From $${ivPrice(IV_DRIPS[0], "mobile")} USD per person · Cabo San Lucas · San José del Cabo`);
}
