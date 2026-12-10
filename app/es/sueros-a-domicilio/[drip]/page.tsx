import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DripPage } from "@/components/DripPage";
import { IV_PAGES, dripHref, ivPageBySlug } from "@/lib/ivpages";
import { languages } from "@/lib/lang";

/** Spanish version of /iv-therapy/<drip> (same slug). Any other slug is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => IV_PAGES.map((p) => ({ drip: p.slug }));
type Props = { params: Promise<{ drip: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = ivPageBySlug((await params).drip);
  if (!p) return {};
  const url = dripHref(p.id, true);
  return { title: { absolute: p.es.title }, description: p.es.desc, alternates: { canonical: url, languages: languages(url) }, openGraph: { url, title: p.es.title, locale: "es_MX" } };
}

export default async function Suero({ params }: Props) {
  const p = ivPageBySlug((await params).drip);
  if (!p) notFound();
  return <DripPage page={p} es />;
}
