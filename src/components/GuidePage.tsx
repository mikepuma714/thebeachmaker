import Link from "next/link";
import { BuyerGuides, type BuyerGuideItem } from "@/components/BuyerGuides";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { FaqList } from "@/components/FaqList";
import { InquiryForm } from "@/components/InquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { OpenConciergeLink } from "@/components/OpenConciergeLink";
import {
  breadcrumbJsonLd,
  faqPageJsonLd,
  webPageJsonLd,
  type FaqItem,
} from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export type GuideSection = {
  heading: string;
  body: string[];
  bullets?: string[];
};

export type GuideRelated = { href: string; label: string };

export function GuidePage({
  path,
  title,
  description,
  eyebrow,
  lead,
  sections,
  faqs,
  related,
  table,
}: {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  lead: string;
  sections: GuideSection[];
  faqs: readonly FaqItem[];
  related: readonly GuideRelated[];
  table?: { caption: string; headers: string[]; rows: string[][] };
}) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: title, path },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          faqPageJsonLd(faqs),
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
              <li className="text-ink">{title}</li>
            </ol>
          </nav>
          <p className="text-xs uppercase tracking-[0.22em] text-bronze">{eyebrow}</p>
          <h1 className="mt-4 max-w-4xl font-serif text-4xl leading-tight text-ink md:text-6xl">{title}</h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-ink-soft md:text-lg">{lead}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/inquire" className="cta-gold inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
              Inquire
            </Link>
            <OpenConciergeLink className="cta-ink inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
              Ask the Concierge
            </OpenConciergeLink>
          </div>
        </div>
      </section>

      <section className="bg-linen">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_0.8fr] md:px-10 md:py-24">
          <article className="space-y-12">
            {sections.map((section) => (
              <div key={section.heading}>
                <h2 className="font-serif text-3xl text-ink md:text-4xl">{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)} className="mt-4 text-base leading-8 text-ink-soft">
                    {paragraph}
                  </p>
                ))}
                {section.bullets?.length ? (
                  <ul className="mt-5 space-y-2 text-sm leading-7 text-ink-soft">
                    {section.bullets.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-bronze" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}

            {table ? (
              <div>
                <h2 className="font-serif text-3xl text-ink md:text-4xl">{table.caption}</h2>
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[32rem] border-collapse text-left text-sm text-ink-soft">
                    <thead>
                      <tr className="border-b border-ink/20 text-xs uppercase tracking-[0.16em] text-ink-soft/70">
                        {table.headers.map((header) => (
                          <th key={header} className="py-3 pr-4 font-medium">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row) => (
                        <tr key={row.join("-")} className="border-b border-ink/10">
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
              </div>
            ) : null}

            <div>
              <h2 className="font-serif text-3xl text-ink md:text-4xl">Common questions</h2>
              <div className="mt-6">
                <FaqList items={faqs} />
              </div>
            </div>

            <BuyerGuides
              tone="light"
              eyebrow="Continue exploring"
              intro="Related ownership guides and next steps for Beachmaker buyers."
              items={related.map(
                (item): BuyerGuideItem => ({
                  href: item.href,
                  title: item.label,
                  description: "Open this guide for more buyer-ready detail.",
                }),
              )}
            />
          </article>

          <aside className="space-y-8 pb-24 md:sticky md:top-28 md:self-start md:pb-28">
            <div className="border border-ink/15 bg-parchment p-6 md:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-bronze">Next step</p>
              <h2 className="mt-3 font-serif text-2xl text-ink">Talk with the team</h2>
              <p className="mt-3 text-sm leading-7 text-ink-soft">
                Current pricing, construction schedule, and third-party projections are confirmed with the Beachmaker
                Concierge or sales team — not published as static figures on this page.
              </p>
              <div className="mt-6">
                <InquiryForm compact />
              </div>
            </div>
          </aside>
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
