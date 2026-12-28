import Link from "next/link";
import { InnerPage } from "@/components/InnerPage";
import type { Article } from "@/lib/articles";

export function InsightsIndex({
  articles,
  basePath = "/insights",
}: {
  articles: Article[];
  basePath?: "/insights" | "/articles";
}) {
  return (
    <InnerPage eyebrow="Insights" title="Notes for" italic="future owners">
      <p className="mb-10 max-w-2xl text-sm leading-7 text-ink-soft">
        Editorial guides on ownership, Residences, and Madeira Beach. New Markdown files dropped into{" "}
        <code className="text-bronze">content/articles/</code> publish automatically at build time.
      </p>
      <div className="grid gap-6">
        {articles.map((article) => (
          <article key={article.slug} className="border-t border-ink/15 pt-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-bronze">
              {article.category} · {article.publishedAt}
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ink">
              <Link href={`${basePath}/${article.slug}`} className="hover:text-bronze">
                {article.title}
              </Link>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft">{article.description}</p>
            <Link
              href={`${basePath}/${article.slug}`}
              className="mt-4 inline-block text-xs uppercase tracking-[0.16em] text-bronze"
            >
              Read article
            </Link>
          </article>
        ))}
        {articles.length === 0 ? (
          <p className="text-sm text-ink-soft">Articles will appear here as they are published.</p>
        ) : null}
      </div>
    </InnerPage>
  );
}
