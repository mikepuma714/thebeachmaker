import { cacheLife } from "next/cache";
import fs from "node:fs";
import path from "node:path";

export type ArticleFaq = {
  question: string;
  answer: string;
};

export type Article = {
  title: string;
  slug: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  category: string;
  image: string;
  keywords: string[];
  faq: ArticleFaq[];
  body: string;
};

const ARTICLES_DIR = path.join(process.cwd(), "content/articles");

function parseScalar(value: string) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  if (!raw.startsWith("---")) {
    return { data: {}, body: raw };
  }
  const end = raw.indexOf("\n---", 3);
  if (end === -1) {
    return { data: {}, body: raw };
  }
  const block = raw.slice(4, end).trim();
  const body = raw.slice(end + 4).replace(/^\s*\n/, "");
  const data: Record<string, unknown> = {};
  const lines = block.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!match) {
      i += 1;
      continue;
    }
    const key = match[1];
    const rest = match[2];
    if (rest === "" || rest === "|" || rest === ">") {
      const items: Record<string, string>[] = [];
      i += 1;
      let current: Record<string, string> | null = null;
      while (i < lines.length && (lines[i].startsWith(" ") || lines[i].startsWith("-") || lines[i].trim() === "")) {
        const itemLine = lines[i];
        const itemStart = itemLine.match(/^\s*-\s+([A-Za-z0-9_]+):\s*(.*)$/);
        const nested = itemLine.match(/^\s+([A-Za-z0-9_]+):\s*(.*)$/);
        if (itemStart) {
          current = { [itemStart[1]]: parseScalar(itemStart[2]) };
          items.push(current);
        } else if (nested && current) {
          current[nested[1]] = parseScalar(nested[2]);
        }
        i += 1;
      }
      data[key] = items;
      continue;
    }
    if (rest.startsWith("[") && rest.endsWith("]")) {
      data[key] = rest
        .slice(1, -1)
        .split(",")
        .map((part) => parseScalar(part))
        .filter(Boolean);
    } else {
      data[key] = parseScalar(rest);
    }
    i += 1;
  }
  return { data, body };
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function toArticle(filename: string, raw: string): Article | null {
  const { data, body } = parseFrontmatter(raw);
  const slug = asString(data.slug) || filename.replace(/\.mdx?$/, "");
  const title = asString(data.title);
  if (!title || !slug) return null;
  const keywords = Array.isArray(data.keywords)
    ? data.keywords.filter((item): item is string => typeof item === "string")
    : asString(data.keywords)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
  const faq = Array.isArray(data.faq)
    ? data.faq
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const record = item as Record<string, string>;
          if (!record.question || !record.answer) return null;
          return { question: record.question, answer: record.answer };
        })
        .filter((item): item is ArticleFaq => item !== null)
    : [];

  const publishedAt =
    asString(data.datePublished) || asString(data.publishedAt);
  const updatedAt =
    asString(data.dateModified) ||
    asString(data.updatedAt) ||
    publishedAt;

  return {
    title,
    slug,
    description: asString(data.description),
    publishedAt,
    updatedAt,
    author: asString(data.author, "The Beachmaker"),
    category: asString(data.category, "Journal"),
    image: asString(data.image),
    keywords,
    faq,
    body,
  };
}

export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"));
  const articles = files
    .map((file) => toArticle(file, fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")))
    .filter((article): article is Article => article !== null);
  return articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getArticle(slug: string): Promise<Article | null> {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}
