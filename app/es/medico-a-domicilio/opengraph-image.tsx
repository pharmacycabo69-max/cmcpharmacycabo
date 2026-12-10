import { MEDICAL_PRICES as P } from "@/lib/team";
import { ogImage } from "@/lib/og";

export const alt = "Médico a domicilio en Los Cabos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return ogImage(alt, `$${P.hotel} USD por visita en tu hotel, villa o casa`);
}
