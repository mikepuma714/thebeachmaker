import Link from "next/link";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { OpenConciergeLink } from "@/components/OpenConciergeLink";
import type { Article } from "@/lib/articles";
import { Markdown } from "@/lib/markdown";
import { OG_IMAGE, absoluteUrl, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export function ArticleDetail({
  article,
  basePath = "/insights",
}: {
  article: Article;
  basePath?: "/insights" | "/articles";
}) {
  const path = `${basePath}/${article.slug}`;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: article.author },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: absoluteUrl("/images/brand/logo-full-dark.png"),
    },
    image: absoluteUrl(article.image || OG_IMAGE.url),
    mainEntityOfPage: absoluteUrl(path),
    keywords: article.keywords.join(", "),
  };

  return (
    <>
      <JsonLd
        data={[
          articleLd,
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Insights", path: basePath },
            { name: article.title, path },
          ]),
          ...(article.faq.length > 0 ? [faqPageJsonLd(article.faq)] : []),
        ]}
      />
      <article className="px-5 pb-20 pt-28 md:px-8 md:pb-28 md:pt-32">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.18em] text-ink-soft/70">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-bronze">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={basePath} className="hover:text-bronze">
                  Insights
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-ink">{article.title}</li>
            </ol>
          </nav>
          <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">
            {article.category} · {article.publishedAt}
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink md:text-5xl">{article.title}</h1>
          <p className="mt-4 text-sm text-ink-soft/70">
            {article.author} · Updated {article.updatedAt}
          </p>
          <div className="prose-beachmaker mt-10 text-ink-soft">
            <Markdown source={article.body} />
          </div>
          {article.faq.length > 0 ? (
            <div className="mt-14">
              <h2 className="font-serif text-3xl text-ink">Questions</h2>
              <div className="mt-6">
                <FaqList items={article.faq} />
              </div>
            </div>
          ) : null}
          <div className="mt-12 flex flex-wrap gap-4">
            <Link href="/inquire" className="cta-gold inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
              Inquire
            </Link>
            <OpenConciergeLink className="cta-ink inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
              Ask the Concierge
            </OpenConciergeLink>
            <Link href={basePath} className="text-xs uppercase tracking-[0.16em] text-bronze self-center">
              Back to insights
            </Link>
          </div>
        </div>
      </article>
      <section className="border-t border-ink/10 bg-parchment">
        <div className="mx-auto max-w-3xl space-y-3 px-5 py-10 md:px-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">Florida disclosure</p>
          <ComplianceNotice tone="form" />
        </div>
      </section>
    </>
  );
}
