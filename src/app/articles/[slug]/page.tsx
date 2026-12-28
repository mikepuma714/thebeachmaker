import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { getArticle, getArticles } from "@/lib/articles";
import { Markdown } from "@/lib/markdown";
import { SITE_NAME, siteUrl } from "@/lib/site";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article" };
  return {
    title: article.title,
    description: article.description,
    keywords: article.keywords,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: article.author },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: `${siteUrl()}/articles/${article.slug}`,
  };

  const faqLd =
    article.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }
      : null;

  return (
    <article className="px-5 pb-20 pt-28 md:px-8 md:pb-28 md:pt-32">
      <JsonLd data={articleLd} />
      {faqLd ? <JsonLd data={faqLd} /> : null}
      <div className="mx-auto max-w-3xl">
        <p className="text-[11px] uppercase tracking-[0.2em] text-goldsands">
          {article.category} · {article.publishedAt}
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">{article.title}</h1>
        <p className="mt-4 text-sm text-bathysmal/65">
          {article.author} · Updated {article.updatedAt}
        </p>
        <div className="mt-10">
          <Markdown source={article.body} />
        </div>
        {article.faq.length > 0 ? (
          <div className="mt-14">
            <h2 className="font-serif text-3xl">Questions</h2>
            <div className="mt-6">
              <FaqList items={article.faq} />
            </div>
          </div>
        ) : null}
        <Link href="/articles" className="mt-12 inline-block text-xs uppercase tracking-[0.16em] text-derecho">
          Back to journal
        </Link>
      </div>
    </article>
  );
}
