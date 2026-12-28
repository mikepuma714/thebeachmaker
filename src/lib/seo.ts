import { SITE_NAME, siteUrl } from "@/lib/site";

export const OG_IMAGE = {
  url: "/images/exterior-gulf-side-sunset-hero.webp",
  width: 1200,
  height: 630,
  alt: "The Beachmaker Autograph Collection Residences on the Gulf in Madeira Beach, Florida",
} as const;

export type FaqItem = { question: string; answer: string };

export function absoluteUrl(path = "/") {
  const base = siteUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqPageJsonLd(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function webPageJsonLd(input: {
  path: string;
  name: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(input.path)}#webpage`,
    url: absoluteUrl(input.path),
    name: input.name,
    description: input.description,
    isPartOf: { "@id": `${absoluteUrl("/")}#website` },
    about: { "@id": `${absoluteUrl("/")}#project` },
  };
}

/** Homepage @graph for Search & AEO — no completion dates, starting prices, or owner-split %. */
export function homepageGraphJsonLd(faqs: readonly FaqItem[]) {
  const base = absoluteUrl("/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${base}#project`,
        name: SITE_NAME,
        url: base,
        logo: absoluteUrl("/images/brand/logo-full-dark.png"),
        description:
          "Preconstruction Autograph Collection Residences in Madeira Beach, Florida — 161 fee-simple Resort Residences and 10 Private Penthouse Residences.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Madeira Beach",
          addressRegion: "FL",
          addressCountry: "US",
        },
      },
      {
        "@type": ["Hotel", "LodgingBusiness"],
        "@id": `${base}#hotel`,
        name: SITE_NAME,
        url: base,
        image: absoluteUrl(OG_IMAGE.url),
        address: {
          "@type": "PostalAddress",
          addressLocality: "Madeira Beach",
          addressRegion: "FL",
          addressCountry: "US",
        },
        amenityFeature: [
          { "@type": "LocationFeatureSpecification", name: "Cozina dining" },
          { "@type": "LocationFeatureSpecification", name: "Dual pools and cabanas" },
          { "@type": "LocationFeatureSpecification", name: "Event venues" },
        ],
      },
      {
        "@type": "Place",
        "@id": `${base}#place`,
        name: "Madeira Beach, Florida",
        description:
          "Gulf Coast beach community about one mile from John's Pass Village & Boardwalk.",
      },
      {
        "@type": "RealEstateAgent",
        "@id": `${base}#broker`,
        name: "CENTURY 21 Beggins Enterprises",
        url: base,
      },
      {
        "@type": "WebSite",
        "@id": `${base}#website`,
        url: base,
        name: SITE_NAME,
        publisher: { "@id": `${base}#project` },
      },
      {
        "@type": "WebPage",
        "@id": `${base}#webpage`,
        url: base,
        name: SITE_NAME,
        isPartOf: { "@id": `${base}#website` },
        about: { "@id": `${base}#project` },
        primaryImageOfPage: absoluteUrl(OG_IMAGE.url),
      },
      faqPageJsonLd(faqs),
    ],
  };
}

export const EXPLORE_LINKS = [
  { href: "/condo-hotel-ownership", label: "Condo-Hotel Ownership" },
  { href: "/residences", label: "Residences & Floor Plans" },
  { href: "/investment-financing", label: "Investing & Financing" },
  { href: "/1031-exchange", label: "1031 Exchange" },
  { href: "/madeira-beach-short-term-rentals", label: "Madeira Beach STRs" },
  { href: "/faq", label: "FAQ Hub" },
  { href: "/insights", label: "Insights" },
] as const;
