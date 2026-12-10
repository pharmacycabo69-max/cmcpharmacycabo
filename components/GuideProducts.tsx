import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { guideProducts } from "@/lib/guide-products";

/** Products related to a travel guide, with price and "Add", plus the link to the whole category. */
export function GuideProducts({ slug }: { slug: string }) {
  const g = guideProducts(slug);
  if (!g) return null;
  return (
    <section className="mt-12 rounded-2xl bg-surface p-4 sm:p-6" aria-labelledby="guide-products">
      <p className="eyebrow">Delivered to your hotel</p>
      <h2 id="guide-products" className="mt-1 text-xl font-semibold text-navy">{g.title} from our Cabo pharmacy</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{g.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      <p className="mt-4 text-xs leading-relaxed text-slate-600">Prices in USD. A pharmacist confirms availability before delivery and can tell you whether a product is right for you.</p>
      <Link href={`/product-category/${g.category}`} className="btn btn-outline mt-4 w-full sm:w-auto">See all {g.categoryName}</Link>
    </section>
  );
}
