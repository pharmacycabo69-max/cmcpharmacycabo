import type { ReactNode } from "react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedServices } from "@/components/RelatedServices";
import { JsonLd, articleSchema, faqSchema, type Crumb } from "@/lib/seo";

export type GuideSection = { id: string; h: string; body: ReactNode };
export type GuideAction = { href: string; label: string; external?: boolean; primary?: boolean };

/**
 * Native guide / local page (no imported WordPress HTML): one H1, short sections, a FAQ that matches the
 * visible text (FAQPage + Article JSON-LD), and booking actions that say what happens when tapped.
 */
export function GuidePage(p: {
  path: string; crumbs: Crumb[]; eyebrow: string; h1: string; intro: ReactNode; description: string;
  updated: string; sections: GuideSection[]; faq: { q: string; a: string }[]; actions: GuideAction[]; note?: ReactNode;
}) {
  const btn = (a: GuideAction) => {
    const cls = `btn ${a.primary ? "btn-primary" : "btn-outline"}`;
    return a.external
      ? <a key={a.href} href={a.href} target="_blank" rel="noopener" className={cls}>{a.label}</a>
      : <Link key={a.href} href={a.href} className={cls}>{a.label}</Link>;
  };
  return (
    <>
      <JsonLd data={[articleSchema({ title: p.h1, description: p.description, path: p.path, date: p.updated, image: null }), faqSchema(p.faq)]} />
      <article className="mx-auto max-w-3xl px-4 py-10">
        <Breadcrumbs items={p.crumbs} />
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-brand">{p.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight md:text-4xl">{p.h1}</h1>
        <p className="mt-3 text-sm text-slate-500">Updated <time dateTime={p.updated}>{new Date(`${p.updated}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</time></p>
        <div className="mt-5 text-lg leading-relaxed text-slate-700">{p.intro}</div>
        <div className="mt-6 flex flex-wrap gap-3">{p.actions.map(btn)}</div>

        <nav aria-label="On this page" className="mt-8 rounded-2xl bg-surface p-5 text-sm">
          <p className="font-semibold">On this page</p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="text-brand hover:underline">{s.h}</a></li>)}</ul>
        </nav>

        {p.sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-20 pt-10" aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`} className="text-2xl font-bold tracking-tight">{s.h}</h2>
            <div className="prose-cmc mt-3 text-slate-700">{s.body}</div>
          </section>
        ))}

        <section className="pt-12" aria-labelledby="faq-h">
          <h2 id="faq-h" className="text-2xl font-bold tracking-tight">Questions</h2>
          <div className="mt-4 divide-y divide-slate-200 border-y border-line">
            {p.faq.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{f.q}<span aria-hidden className="text-brand transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-10 rounded-3xl bg-navy px-6 py-8 text-white">
          <p className="text-xl font-bold">Ready to ask?</p>
          <div className="mt-4 flex flex-wrap gap-3 [&_.btn-outline]:border-white/40 [&_.btn-outline]:bg-transparent [&_.btn-outline]:text-white">{p.actions.map(btn)}</div>
        </div>
        {p.note && <p className="mt-8 text-xs leading-relaxed text-slate-500">{p.note}</p>}
        <div className="mt-10"><RelatedServices /></div>
      </article>
    </>
  );
}
