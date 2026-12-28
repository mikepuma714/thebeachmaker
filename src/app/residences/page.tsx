import type { Metadata } from "next";
import Link from "next/link";
import { BuyerGuides } from "@/components/BuyerGuides";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { JsonLd } from "@/components/JsonLd";
import { OpenConciergeLink } from "@/components/OpenConciergeLink";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";
import {
  OG_IMAGE,
  absoluteUrl,
  breadcrumbJsonLd,
  faqPageJsonLd,
  webPageJsonLd,
  type FaqItem,
} from "@/lib/seo";
import { RESIDENCE_SF_TABLE } from "@/lib/seo-guides";
import { SITE_NAME, siteUrl } from "@/lib/site";

const path = "/residences";
const title = "Residences & Floor Plans";
const description =
  "Explore 161 fee-simple Resort Residences and 10 Private Penthouse Residences at The Beachmaker — crawlable square-footage ranges, floor plans, and Autograph Collection ownership details. Ask the Concierge for current unit pricing.";

const faqs: FaqItem[] = [
  {
    question: "What Residence types are available?",
    answer:
      "Resort Residences on floors four through seven include King, Double Queen, Cabana, One-Bedroom Villa, Family or bunk-villa, and Hospitality layouts. Ten Private Penthouse Residences, Units 801 through 810, offer larger private homes with unlimited personal use where the declaration permits.",
  },
  {
    question: "Are square footages exact?",
    answer:
      "Published figures are approximate architectural ranges. Florida condominium documents explain measurement methods, and field dimensions may vary. Confirm exact unit square footage in the offering materials and with the sales team before you purchase.",
  },
  {
    question: "Where do I get current pricing?",
    answer:
      "This page does not publish starting prices or a public price list. Ask the Beachmaker Concierge or sales team for current availability and pricing for the Residence or Private Penthouse you are considering.",
  },
];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: `${siteUrl()}${path}`,
    images: [{ ...OG_IMAGE }],
  },
};

export default function ResidencesPage() {
  const apartmentComplex = {
    "@context": "https://schema.org",
    "@type": "ApartmentComplex",
    "@id": `${absoluteUrl(path)}#complex`,
    name: SITE_NAME,
    url: absoluteUrl(path),
    description,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Madeira Beach",
      addressRegion: "FL",
      addressCountry: "US",
    },
    numberOfAccommodationUnits: 171,
  };

  const rooms = RESIDENCE_SF_TABLE.rows.slice(0, -1).map((row) => ({
    "@type": row[0].includes("Hospitality") || row[0].includes("Villa") ? "Suite" : "HotelRoom",
    name: row[0],
    description: `${row[1]}; approx. AC ${row[2]} SF; balcony ${row[3]} SF; ${row[4]}.`,
  }));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: title, path },
          ]),
          faqPageJsonLd(faqs),
          webPageJsonLd({ path, name: `${title} | ${SITE_NAME}`, description }),
          apartmentComplex,
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Beachmaker Residence types",
            itemListElement: rooms.map((room, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: room,
            })),
          },
        ]}
      />

      <section className="border-b border-ink/10 bg-parchment">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
          <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.18em] text-ink-soft/70">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-bronze">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-ink">{title}</li>
            </ol>
          </nav>
          <p className="text-xs uppercase tracking-[0.22em] text-bronze">Residences</p>
          <h1 className="mt-4 max-w-4xl font-serif text-4xl leading-tight text-ink md:text-6xl">
            161 fee-simple Resort Residences
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-ink-soft md:text-lg">
            Five primary Resort layouts on floors 4–7 with up to 90 personal-use days, plus 10 Private Penthouse
            Residences with unlimited personal use. Exact unit pricing is confirmed with the Concierge or sales team.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/inquire" className="cta-gold inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
              Inquire for pricing
            </Link>
            <OpenConciergeLink className="cta-ink inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
              Ask the Concierge
            </OpenConciergeLink>
          </div>
        </div>
      </section>

      <section className="bg-linen">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
          <h2 className="font-serif text-3xl text-ink md:text-4xl">{RESIDENCE_SF_TABLE.caption}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-ink-soft">
            Approximate architectural ranges for planning. Dimensions are subject to the Florida offering documents and
            field verification. No public starting prices are listed here.
          </p>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm text-ink-soft">
              <thead>
                <tr className="border-b border-ink/20 text-xs uppercase tracking-[0.16em] text-ink-soft/70">
                  {RESIDENCE_SF_TABLE.headers.map((header) => (
                    <th key={header} className="py-3 pr-4 font-medium">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RESIDENCE_SF_TABLE.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-ink/10">
                    {row.map((cell) => (
                      <td key={cell} className="py-3 pr-4 align-top">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-16">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">Floor plans & renderings</h2>
            <p className="mt-4 mb-10 max-w-2xl text-sm leading-7 text-ink-soft">
              Explore Residence types visually. Owners receive 90 days of personal use per year on the Resort tier;
              outside those stays, Marriott’s Autograph Collection hotel operates the Residence hands-off.
            </p>
            <ResidencesExplorer />
          </div>

          <div className="mt-16">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">Common questions</h2>
            <div className="mt-6 divide-y divide-ink/15 border-y border-ink/15">
              {faqs.map((item) => (
                <div key={item.question} className="py-5">
                  <h3 className="font-serif text-lg text-ink md:text-xl">{item.question}</h3>
                  <p className="mt-3 text-sm leading-7 text-ink-soft">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <BuyerGuides
            className="mt-12"
            tone="light"
            intro="Related paths after reviewing Residence types and floor plans."
            items={[
              {
                href: "/condo-hotel-ownership",
                title: "Condo-Hotel Ownership",
                description: "How fee-simple ownership and the rental program work together.",
              },
              {
                href: "/penthouses",
                title: "Private Penthouse Residences",
                description: "Units 801–810 with unlimited personal use where permitted.",
              },
              {
                href: "/floor-plans",
                title: "Floor Plans Gallery",
                description: "Browse architectural plans across the Residence collection.",
              },
            ]}
          />
        </div>
      </section>

      <section className="border-t border-ink/10 bg-parchment">
        <div className="mx-auto max-w-6xl space-y-3 px-6 py-10 md:px-10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">Florida disclosure</p>
          <ComplianceNotice tone="form" />
        </div>
      </section>
    </>
  );
}
