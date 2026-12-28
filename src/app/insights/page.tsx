import type { Metadata } from "next";
import { InsightsIndex } from "@/components/InsightsIndex";
import { getArticles } from "@/lib/articles";
import { OG_IMAGE } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Editorial insights on Beachmaker ownership, Residences, financing, and Madeira Beach — published automatically from content/articles.",
  alternates: { canonical: "/insights" },
  openGraph: {
    title: "Insights | The Beachmaker",
    description:
      "Guides for future owners of The Beachmaker, Autograph Collection Residences in Madeira Beach.",
    url: `${siteUrl()}/insights`,
    images: [{ ...OG_IMAGE }],
  },
};

export default async function InsightsPage() {
  const articles = await getArticles();
  return <InsightsIndex articles={articles} basePath="/insights" />;
}
