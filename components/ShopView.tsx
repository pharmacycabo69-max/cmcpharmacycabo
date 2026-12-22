import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductCard } from "@/components/ProductCard";
import { StayBar } from "@/components/StayBar";
import { SeasonalCampaign } from "@/components/campaign/SeasonalCampaign";
import { dealCampaign, discountLabel } from "@/lib/campaigns";
import { categories, isIndexableCategory, search, topCategories, type Category } from "@/lib/products";
import { categoryContent, relatedGuides } from "@/lib/category-content";
import { JsonLd, faqSchema } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";

type Params = { q?: string; page?: string; sort?: string; deals?: string };

export function ShopView({ base, params, category }: { base: string; params: Params; category?: Category }) {
  // ?deals=<campaign id>: the participating products of a seasonal campaign (noindex; reached from the campaign only)
  const deal = category ? undefined : dealCampaign(params.deals);
  const res = search({ q: params.q, cat: category?.id, page: Number(params.page) || 1, sort: params.sort, ids: deal?.eligibleProductIds });
  const href = (page: number) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.sort) sp.set("sort", params.sort);
    if (deal) sp.set("deals", deal.id);
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    return qs ? `${base}?${qs}` : base;
  };
  // Shoppable categories only: supplier taxonomy (brands, import buckets, extended catalog) stays out of navigation (V4 §5)
  const chips = (category ? categories.filter((c) => c.parent === category.id && c.count > 0) : topCategories()).filter(isIndexableCategory).filter((c) => !/^(brands|medicashop|extended)/.test(c.slug)).slice(0, 20);
  const crumbs = category ? [{ name: "Pharmacy", href: "/shop" }, { name: category.name, href: base }] : [{ name: "Pharmacy", href: "/shop" }];
  // Editorial content only on the canonical first page (not on search/sort/paginated variants)
  const content = category && !params.q && !params.sort && res.page === 1 ? categoryContent(category.slug) : undefined;
  const guides = content ? relatedGuides(content) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <Breadcrumbs items={crumbs} />
      {category && (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: category.name, url: abs(base), mainEntity: { "@type": "ItemList", itemListElement: res.items.slice(0, 12).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/product/${p.slug}`), name: p.name })) } }} />
      )}
      {content && <JsonLd data={faqSchema(content.faq)} />}
      <h1 className="mt-5 font-display text-[clamp(1.75rem,1.4rem+1.2vw,2.25rem)] font-bold tracking-tight text-navy">{category ? categoryContent(category.slug)?.h1 ?? category.name : "Search pharmacy products in Cabo"}</h1>
      {/* Brief 12 Dec (ref 06): the search first, sort and categories compact under it */}
      <form action={base} className="mt-4 grid grid-cols-[1fr_auto] gap-2 sm:flex sm:gap-3" role="search">
        <label className="sr-only" htmlFor="q">Search products</label>
        <input id="q" name="q" defaultValue={params.q} placeholder="Search products…" className="field min-h-12 min-w-0 sm:flex-1" />
        <label className="sr-only" htmlFor="sort">Sort</label>
        <select id="sort" name="sort" defaultValue={params.sort ?? ""} className="field order-last col-span-2 !w-auto justify-self-start !py-1.5 text-sm sm:order-none sm:!py-[.7rem]">
          <option value="">Sort: default</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        <button className="btn btn-primary min-h-12">Search</button>
      </form>
      <p className="mt-3 text-sm text-slate-600">
        {category ? `Shop ${category.name.toLowerCase()} with delivery to your hotel or villa in Los Cabos, 8 am – 11:30 pm daily.` : "Medications, vitamins, personal care and health essentials, delivered daily in Cabo San Lucas and San José del Cabo."}{" "}
        <span className="text-slate-500">{res.total.toLocaleString()} items in the catalog · availability confirmed by a pharmacist</span>
      </p>
      {params.q && (
        <p className="mt-3 text-sm">
          {/* catálogo completo del sistema central (dueño, 2026-12-22); enlace normal: /tienda es un rewrite */}
          <a className="font-semibold text-teal-700 underline" href={`/tienda?${new URLSearchParams({ q: params.q })}`}>Search “{params.q}” in the full catalog</a>{" "}
          <span className="text-slate-500">— every product we carry, prescription medicines only with a video consultation.</span>
        </p>
      )}
      <StayBar />
      {deal && (
        <p className="mt-4 rounded-xl border border-[#d4b26a]/60 bg-[#fbf7ee] px-4 py-3 text-sm text-navy">
          <b>{deal.campaignName}:</b> {deal.eligibleProductIds.length} participating OTC products. Mention code <b className="font-display tracking-wider">{deal.couponCode}</b> in your request; the pharmacist applies {discountLabel(deal)} to the total confirmed with you. <Link href="/shop" className="font-semibold text-brand underline">All products</Link>
        </p>
      )}
      {content && (
        <p className="mt-4 hidden max-w-3xl text-[15px] leading-relaxed text-slate-700 md:block">{content.intro[0]}</p>
      )}

      {chips.length > 0 && (
        <ul className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" aria-label="Categories">
          {chips.map((c) => (
            <li key={c.id} className="shrink-0"><Link href={`/product-category/${c.slug}`} className="inline-block whitespace-nowrap rounded-full border border-line bg-white px-3.5 py-2 text-xs font-medium text-navy hover:border-brand hover:text-brand">{c.name} <span className="text-slate-400">({c.count})</span></Link></li>
          ))}
        </ul>
      )}

      {res.items.length === 0 ? (
        <div className="mx-auto mt-10 max-w-lg rounded-[14px] border border-line bg-white p-6 text-center">
          <p className="font-semibold text-navy">{params.q ? <>We couldn&apos;t find &ldquo;{params.q}&rdquo; in the online catalog.</> : "No products found."}</p>
          <p className="mt-1 text-sm text-slate-600">Not everything we stock is online. Send the name or a photo of the box and a pharmacist will check it for you. Asking costs nothing.</p>
          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
            <a href={`${SITE.whatsapp}?text=${encodeURIComponent(`Hi! Do you have ${params.q ?? "this product"}?`)}`} target="_blank" rel="noopener" className="btn btn-wa">Ask on WhatsApp</a>
            <Link href="/request" className="btn btn-outline">Add it to my request</Link>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {res.items.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}

      {!params.q && res.page === 1 && <SeasonalCampaign placement="shop" className="mt-10" />}

      {res.pages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4 text-sm">
          {res.page > 1 && <Link href={href(res.page - 1)} rel="prev" className="btn btn-outline !py-2">← Previous</Link>}
          <span className="text-slate-500">Page {res.page} of {res.pages}</span>
          {res.page < res.pages && <Link href={href(res.page + 1)} rel="next" className="btn btn-outline !py-2">Next →</Link>}
        </nav>
      )}

      {!category && !params.q && !params.sort && res.page === 1 && (
        <section className="mt-14" aria-labelledby="how-order">
          <h2 id="how-order" className="text-xl font-semibold">How to order from our Cabo pharmacy</h2>
          <ol className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              ["1. Send your list", "Tap Order on any product, or send us a photo of what you need on WhatsApp, in English or Spanish. Prescription medicines require a valid prescription."],
              ["2. Confirm the total", `We confirm availability, price and delivery time before we go. Delivery is free on orders of $${SITE.freeDeliveryFrom} or more.`],
              ["3. Receive it", "We deliver to hotels, resorts, villas and homes in Cabo San Lucas and San José del Cabo, every day from 8 am to 11:30 pm."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line bg-white p-5">
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-slate-600">
            Looking for prices? See the <Link href="/price-list" className="font-medium text-brand">Cabo pharmacy price list</Link>. Need a prescription or a consultation first? <Link href="/hotel-doctor-cabo" className="font-medium text-brand">Doctor at your hotel</Link> or <Link href="/doctor-consultation#book-video" className="font-medium text-brand">by video</Link>, by appointment, or find <Link href="/locations" className="font-medium text-brand">a pharmacy near you</Link>.
          </p>
        </section>
      )}

      {content && (
        <section className="mt-14 max-w-3xl" aria-labelledby="cat-faq">
          {/* Phones see the products first; the buying advice comes here */}
          <div className="mb-10 space-y-3 text-[15px] leading-relaxed text-slate-700">
            {content.intro.map((t, i) => <p key={t.slice(0, 24)} className={i === 0 ? "md:hidden" : ""}>{t}</p>)}
          </div>
          <h2 id="cat-faq" className="text-xl font-semibold">Frequently asked questions</h2>
          <div className="mt-4 divide-y divide-slate-200 border-y border-line">
            {content.faq.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-600">
            Prices for the most requested items are on our <Link href="/price-list" className="font-medium text-brand">Cabo pharmacy price list</Link>.
          </p>
          {guides.length > 0 && (
            <>
              <h2 className="mt-8 text-lg font-semibold">Related guides</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {guides.map((g) => <li key={g.href}><Link href={g.href} className="text-brand hover:underline">{g.title}</Link></li>)}
              </ul>
            </>
          )}
        </section>
      )}
    </div>
  );
}
