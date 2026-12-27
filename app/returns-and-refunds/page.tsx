import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { VISIT_POLICY } from "@/lib/policy";
import { SITE } from "@/lib/site";

/**
 * Same URL as before. It replaces the WooCommerce sample policy ("This is a sample page", DVDs, "{email address}") with the
 * refund rules already published on the booking pages. The conditions to return a pharmacy product are not defined yet:
 * the page says to ask, and the owner has to supply them.
 */
const PATH = "/returns-and-refunds";
export const metadata: Metadata = {
  title: "Refunds and Returns",
  description: "Refunds at CMC Pharmacy Cabo: doctor visits, IV therapy and pharmacy orders, and what to do if something arrives damaged or wrong.",
  alternates: { canonical: PATH },
  openGraph: { url: PATH, images: ["/opengraph-image"] },
};

export default function Refunds() {
  const wa = `${SITE.whatsapp}?text=${encodeURIComponent("Hi! I have a question about a refund.")}`;
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ name: "Refunds and returns", href: PATH }]} />
      <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight md:text-4xl">Refunds and returns</h1>
      <div className="prose-cmc mt-8">
        <h2>Doctor visits at your hotel, villa or home</h2>
        <p>{VISIT_POLICY} If we cannot attend you, we also refund 100%.</p>
        <h2>IV therapy and clinic visits</h2>
        <p>You pay by card when you book. If we cannot attend you, we refund 100%. To change or cancel a booking, message us on WhatsApp with your folio.</p>
        <h2>Video consultations, lab tests and imaging</h2>
        <p>Nothing is charged when you send the request. We confirm the price with you first.</p>
        <h2>Pharmacy orders</h2>
        <p>A pharmacist confirms availability, prescription requirements and the total before you pay. Check your order when you receive it. If something is damaged, missing or not what you asked for, send us a photo and your order details on WhatsApp.</p>
        <p>Some medicines and personal care items may not be returnable once delivered. If you think you may need to return a product, ask us before you pay.</p>
        <h2>Questions</h2>
        <p><a href={wa} target="_blank" rel="noopener">Write to us on WhatsApp</a> ({SITE.whatsappDisplay}) or see <Link href="/contact-us">contact and hours</Link>.</p>
      </div>
    </article>
  );
}
