import { RMC_STORES } from "@/lib/rmc";
import { SITE, abs } from "@/lib/site";
import { DOCTOR } from "@/lib/team";

export type Crumb = { name: string; href: string };

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const orgId = `${SITE.url}/#pharmacy`;
export const parentId = `${SITE.url}/#rmc`;
/** The associated clinic (clinic visits, the doctor). Its own site is the reference for its details. */
export const clinicId = `${SITE.url}/#clinic`;
/** Stable id of each walk-in store: the same one its /locations page declares. */
export const storeId = (slug: string) => `${abs(`/locations/${slug}`)}#pharmacy`;

/** RMC Pharmacy runs the stores; CMC Pharmacy Cabo is its delivery & concierge service. */
export const parentOrg = () => ({
  "@type": "Organization",
  "@id": parentId,
  name: SITE.parent,
  url: abs("/locations"),
  subOrganization: RMC_STORES.map((s) => ({ "@id": storeId(s.slug) })),
});

/** Cabo Walk-In Clinic as its own entity: CMC books visits there, it is not a CMC branch. */
export const clinicSchema = () => ({
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  "@id": clinicId,
  name: DOCTOR.clinic,
  url: "https://www.cabowalkinclinic.com",
});

export const pharmacySchema = () => ({
  "@context": "https://schema.org",
  "@type": ["Pharmacy", "LocalBusiness"],
  "@id": orgId,
  name: SITE.name,
  url: SITE.url,
  parentOrganization: parentOrg(),
  logo: abs(SITE.logo),
  image: abs(SITE.logo),
  description: SITE.description,
  telephone: SITE.phone,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.street,
    addressLocality: SITE.locality,
    addressRegion: SITE.region,
    postalCode: SITE.postalCode,
    addressCountry: SITE.country,
  },
  areaServed: [
    { "@type": "City", name: "Cabo San Lucas" },
    { "@type": "City", name: "San José del Cabo" },
    { "@type": "AdministrativeArea", name: "Los Cabos" },
  ],
  // Delivery service hours (master data §2); stores have their own hours on /locations
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: SITE.deliveryHours.opens,
    closes: SITE.deliveryHours.closes,
  },
  // No aggregateRating: self-served ratings are not eligible and the figures are not verified for this brand
});

export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  url: SITE.url,
  name: SITE.name,
  publisher: { "@id": orgId },
  inLanguage: "en-US",
  potentialAction: { "@type": "SearchAction", target: `${SITE.url}/shop?q={search_term_string}`, "query-input": "required name=search_term_string" },
});

export const breadcrumbSchema = (crumbs: Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.href) })),
});

export const faqSchema = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
});

export const articleSchema = (a: { title: string; description: string; path: string; date: string | null; image: string | null }) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: a.title,
  description: a.description,
  mainEntityOfPage: abs(a.path),
  datePublished: a.date ?? undefined,
  dateModified: a.date ?? undefined,
  image: a.image ? abs(a.image) : abs(SITE.logo),
  author: { "@type": "Organization", name: SITE.name, url: SITE.url },
  publisher: { "@id": orgId },
});
