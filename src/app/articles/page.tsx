import type { Metadata } from "next";
import Link from "next/link";
import { InnerPage } from "@/components/InnerPage";
import { getArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Articles on ownership, residences, and Madeira Beach from The Beachmaker, Autograph Collection Residences.",
  alternates: { canonical: "/articles" },
};

export default async function ArticlesPage() {
  const articles = await getArticles();

  return (
    <InnerPage eyebrow="Journal" title="Notes for" italic="future owners">
      <div className="grid gap-6">
        {articles.map((article) => (
          <article key={article.slug} className="border-t border-bathysmal/15 pt-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-goldsands">
              {article.category} · {article.publishedAt}
            </p>
            <h2 className="mt-2 font-serif text-3xl">
              <Link href={`/articles/${article.slug}`} className="hover:text-derecho">
                {article.title}
              </Link>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-bathysmal/75">{article.description}</p>
            <Link
              href={`/articles/${article.slug}`}
              className="mt-4 inline-block text-xs uppercase tracking-[0.16em] text-derecho"
            >
              Read article
            </Link>
          </article>
        ))}
      </div>
    </InnerPage>
  );
}
