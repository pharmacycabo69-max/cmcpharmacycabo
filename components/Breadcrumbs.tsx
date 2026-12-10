import Link from "next/link";
import { JsonLd, breadcrumbSchema, type Crumb } from "@/lib/seo";

export function Breadcrumbs({ items, home = { name: "Home", href: "/" } }: { items: Crumb[]; home?: Crumb }) {
  const all = [home, ...items];
  return (
    <>
      <JsonLd data={breadcrumbSchema(all)} />
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        {/* Phones: one line, with the current page cut short (its full name is the heading right below) */}
        <ol className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap sm:flex-wrap sm:overflow-visible sm:whitespace-normal">
          {all.map((c, i) => (
            <li key={c.href} className={`flex items-center gap-1.5 ${i === all.length - 1 ? "min-w-0" : "shrink-0"}`}>
              {i > 0 && <span aria-hidden>/</span>}
              {i === all.length - 1 ? <span aria-current="page" className="truncate text-slate-700 sm:whitespace-normal">{c.name}</span> : <Link href={c.href} className="hover:text-brand">{c.name}</Link>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
