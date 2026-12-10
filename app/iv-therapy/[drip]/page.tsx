import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DripPage } from "@/components/DripPage";
import { IV_PAGES, dripHref, ivPageBySlug } from "@/lib/ivpages";
import { languages } from "@/lib/lang";

/** One page per IV drip (lib/ivpages.ts). Any other slug is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => IV_PAGES.map((p) => ({ drip: p.slug }));
type Props = { params: Promise<{ drip: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = ivPageBySlug((await params).drip);
  if (!p) return {};
  const url = dripHref(p.id);
  return { title: { absolute: p.en.title }, description: p.en.desc, alternates: { canonical: url, languages: languages(url) }, openGraph: { url, title: p.en.title } };
}

export default async function Drip({ params }: Props) {
  const p = ivPageBySlug((await params).drip);
  if (!p) notFound();
  return <DripPage page={p} />;
}
