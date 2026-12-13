import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RequestView } from "@/components/RequestView";

export const metadata: Metadata = {
  title: "Your pharmacy request",
  description: "Review the products in your pharmacy request and send it to our team. No payment until a pharmacist confirms availability and the total.",
  alternates: { canonical: "/request" },
  robots: { index: false, follow: true },
};

export default function RequestPage() {
  return (
    <div className="mx-auto max-w-[73.75rem] px-4 py-10">
      <Breadcrumbs items={[{ name: "Pharmacy", href: "/shop" }, { name: "Your request", href: "/request" }]} />
      <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">Request pharmacy delivery</h1>
      <p className="mt-2 max-w-2xl text-slate-600">Send your list and your hotel. A pharmacist confirms availability, prescription requirements, the total and the estimated time. You pay nothing now. Requests online any time; we answer and deliver every day, 8 am – 11:30 pm.</p>
      <RequestView />
    </div>
  );
}
