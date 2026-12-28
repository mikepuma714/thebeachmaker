import type { Metadata } from "next";
import Link from "next/link";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import {
  OG_IMAGE,
  absoluteUrl,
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
          <ul className="mt-8 flex flex-wrap gap-3 text-xs uppercase tracking-[0.16em] text-bronze">
            {FAQ_HUB_SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="underline-offset-4 hover:underline">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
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

          <div>
            <h2 className="font-serif text-3xl text-ink md:text-4xl">Continue exploring</h2>
            <ul className="mt-5 space-y-3 text-sm text-ink-soft">
              <li>
                <Link href="/condo-hotel-ownership" className="text-bronze underline-offset-4 hover:underline">
                  Condo-hotel ownership & rental program
                </Link>
              </li>
              <li>
                <Link href="/residences" className="text-bronze underline-offset-4 hover:underline">
                  Residences & floor plans
                </Link>
              </li>
              <li>
                <Link href="/investment-financing" className="text-bronze underline-offset-4 hover:underline">
                  Investing & financing
                </Link>
              </li>
              <li>
                <Link href="/1031-exchange" className="text-bronze underline-offset-4 hover:underline">
                  1031 exchange overview
                </Link>
              </li>
              <li>
                <Link href="/madeira-beach-short-term-rentals" className="text-bronze underline-offset-4 hover:underline">
                  Madeira Beach & short-term rentals
                </Link>
              </li>
              <li>
                <Link href="/inquire" className="text-bronze underline-offset-4 hover:underline">
                  Inquire
                </Link>
              </li>
            </ul>
            <p className="mt-6 text-xs text-ink-soft/70">
              Canonical:{" "}
              <a href={absoluteUrl(path)} className="underline-offset-2 hover:underline">
                {absoluteUrl(path)}
              </a>
            </p>
          </div>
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
