import type { Metadata } from "next";
import { InsightsIndex } from "@/components/InsightsIndex";
import { getArticles } from "@/lib/articles";
import { OG_IMAGE } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Articles and insights on ownership, residences, and Madeira Beach from The Beachmaker, Autograph Collection Residences.",
  alternates: { canonical: "/insights" },
  openGraph: {
    title: "Insights | The Beachmaker",
    description:
      "Guides for future owners of The Beachmaker, Autograph Collection Residences in Madeira Beach.",
    url: `${siteUrl()}/insights`,
    images: [{ ...OG_IMAGE }],
  },
};

/** Kept for existing header/nav links — same dynamic article index as /insights. */
export default async function ArticlesPage() {
  const articles = await getArticles();
  return <InsightsIndex articles={articles} basePath="/articles" />;
}
