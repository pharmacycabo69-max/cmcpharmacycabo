import { IV_DRIPS, ivPrice } from "@/lib/ivtherapy";
import { ogImage } from "@/lib/og";

export const alt = "Sueros a domicilio en Los Cabos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return ogImage(alt, `Desde $${ivPrice(IV_DRIPS[0], "mobile")} USD por persona en tu hotel, villa o casa`);
}
