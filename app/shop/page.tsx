import type { Metadata } from "next";
import { ShopView } from "@/components/ShopView";

type SP = { q?: string; page?: string; sort?: string; deals?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const title = page > 1 ? `Pharmacy Products in Cabo San Lucas – Page ${page} | CMC` : "Pharmacy Products in Cabo San Lucas | CMC";
  return {
    title: { absolute: title },
    description: "Browse pharmacy products by category, compare sizes and add items to a request. A pharmacist checks availability before payment.",
    alternates: { canonical: page > 1 ? `/shop?page=${page}` : "/shop" },
    robots: sp.q || sp.sort || sp.deals ? { index: false, follow: true } : undefined,
  };
}

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  return <ShopView base="/shop" params={await searchParams} />;
}
