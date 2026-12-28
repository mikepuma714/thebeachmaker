import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const articles = await getArticles();
  const lastmod = new Date("2026-12-28");
  const routes = [
    "",
    "/residences",
    "/penthouses",
    "/floor-plans",
    "/amenities",
    "/area",
    "/faq",
    "/inquire",
    "/articles",
  ];

  return [
    ...routes.map((route) => ({
      url: `${base}${route || "/"}`,
      lastModified: lastmod,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...articles.map((article) => ({
      url: `${base}/articles/${article.slug}`,
      lastModified: new Date(article.updatedAt || article.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
