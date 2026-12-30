"use client";

import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/articles";

/** Prefer these three buyer guides, each with a distinct cover. */
const GUIDE_PICKS = [
  {
    slug: "the-beachmaker-madeira-beach-condo-hotel-explained",
    image: "/images/exterior-gulf-side-sunset-hero.webp",
    /** Display-only; article slug/body unchanged. */
    excerpt:
      "What is The Beachmaker in Madeira Beach? A clear guide to the Marriott Branded Residences: ownership, amenities, Founders Club, and how to buy.",
  },
  {
    slug: "condo-hotel-rental-program-revenue-split-personal-use",
    image: "/images/suite-king-living-area.webp",
  },
  {
    slug: "owning-at-the-beachmaker-madeira-beach",
    image: "/images/beach-dune-path.webp",
    excerpt:
      "A buyer-first guide to The Beachmaker, Marriott Branded Residences in Madeira Beach — Residences, Private Penthouse homes, Founders Club, expertly managed ownership, amenities, and the path to ownership.",
  },
] as const;

type V3GuidesProps = {
  articles: Article[];
};

export function V3Guides({ articles }: V3GuidesProps) {
  const bySlug = new Map(articles.map((article) => [article.slug, article]));
  const guides: Article[] = [];
  for (const pick of GUIDE_PICKS) {
    const article = bySlug.get(pick.slug);
    if (!article) continue;
    guides.push({
      ...article,
      image: pick.image,
      description: "excerpt" in pick && pick.excerpt ? pick.excerpt : article.description,
    });
  }

  if (guides.length === 0) return null;

  return (
    <section
      id="guides"
      className="scroll-mt-28 border-t border-ink/10 bg-linen-deep/30 px-5 py-20 sm:scroll-mt-20 md:px-8 md:py-28"
      data-v3-guides
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">Guides</p>
            <h2 className="mt-3 font-serif text-3xl text-ink md:text-4xl">For buyers who want more</h2>
          </div>
          <Link
            href="/insights"
            className="hidden text-[11px] uppercase tracking-[0.16em] text-ink/55 hover:text-ink sm:inline"
          >
            All guides
          </Link>
        </div>

        <ul className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          {guides.map((article) => (
            <li key={article.slug}>
              <Link
                href={`/insights/${article.slug}`}
                className="group flex h-full flex-col"
                data-guide-card={article.slug}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-linen-deep">
                  <Image
                    src={article.image}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    sizes="(min-width: 768px) 30vw, 100vw"
                  />
                </div>
                <p className="mt-5 text-[10px] uppercase tracking-[0.16em] text-bronze">
                  {article.category}
                </p>
                <h3 className="mt-2 font-serif text-xl leading-snug text-ink group-hover:text-bronze md:text-[1.35rem]">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">
                  {article.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 sm:hidden">
          <Link href="/insights" className="text-[11px] uppercase tracking-[0.16em] text-ink/55">
            All guides
          </Link>
        </div>
      </div>
    </section>
  );
}
