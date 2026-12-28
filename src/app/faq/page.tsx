import type { Metadata } from "next";
import Link from "next/link";
import { BuyerGuides, PRIMARY_BUYER_GUIDES } from "@/components/BuyerGuides";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import {
  OG_IMAGE,
  breadcrumbJsonLd,
  faqPageJsonLd,
  webPageJsonLd,
} from "@/lib/seo";
import { FAQ_HUB_ALL, FAQ_HUB_SECTIONS } from "@/lib/seo-guides";
import { SITE_NAME, siteUrl } from "@/lib/site";

const path = "/faq";
const title = "The Beachmaker FAQ Hub";
const description =
  "Answers about The Beachmaker project, Residences, ownership and rental program, financing, 1031 exchanges, Madeira Beach & John's Pass, and the buying process.";

export const metadata: Metadata = {
  title: "FAQ Hub",
  description,
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: `${siteUrl()}${path}`,
    images: [{ ...OG_IMAGE }],
  },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FAQ Hub", path },
          ]),
          faqPageJsonLd(FAQ_HUB_ALL),
          webPageJsonLd({ path, name: `${title} | ${SITE_NAME}`, description }),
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
              <li className="text-ink">FAQ Hub</li>
            </ol>
          </nav>
          <p className="text-xs uppercase tracking-[0.22em] text-bronze">FAQ Hub</p>
          <h1 className="mt-4 max-w-4xl font-serif text-4xl leading-tight text-ink md:text-6xl">
            Direct answers buyers ask first
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-ink-soft md:text-lg">
            Organized by topic. Current pricing, construction schedule, and third-party projections are confirmed with
            the Beachmaker Concierge or sales team.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {FAQ_HUB_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="flex min-h-11 items-center border border-ink/15 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-bronze hover:border-bronze/50"
              >
                {section.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-linen">
        <div className="mx-auto max-w-6xl space-y-16 px-6 py-16 md:px-10 md:py-24">
          {FAQ_HUB_SECTIONS.map((section) => (
            <div key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="font-serif text-3xl text-ink md:text-4xl">{section.title}</h2>
              <div className="mt-6">
                <FaqList items={section.faqs} />
              </div>
            </div>
          ))}

          <BuyerGuides
            tone="light"
            intro="Ownership, Residences, financing, and Madeira Beach guides for the next step after the FAQ."
            items={[
              ...PRIMARY_BUYER_GUIDES,
              {
                href: "/residences",
                title: "Residences & Floor Plans",
                description: "Square-footage ranges, layouts, and visual floor plans.",
              },
              {
                href: "/inquire",
                title: "Inquire",
                description: "Send a note to the Beachmaker sales team.",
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
