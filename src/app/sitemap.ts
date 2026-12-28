import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site";

const STATIC_ROUTES = [
  "",
  "/condo-hotel-ownership",
  "/residences",
  "/investment-financing",
  "/1031-exchange",
  "/faq",
  "/madeira-beach-short-term-rentals",
  "/insights",
  "/articles",
  "/penthouses",
  "/floor-plans",
  "/amenities",
  "/area",
  "/inquire",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const articles = await getArticles();
  const lastmod = new Date();

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${base}${route || "/"}`,
      lastModified: lastmod,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : route.startsWith("/condo") || route === "/residences" ? 0.9 : 0.7,
    })),
    ...articles.flatMap((article) => {
      const modified = new Date(article.updatedAt || article.publishedAt);
      return [
        {
          url: `${base}/insights/${article.slug}`,
          lastModified: modified,
          changeFrequency: "monthly" as const,
          priority: 0.6,
        },
        {
          url: `${base}/articles/${article.slug}`,
          lastModified: modified,
          changeFrequency: "monthly" as const,
          priority: 0.5,
        },
      ];
    }),
  ];
}
