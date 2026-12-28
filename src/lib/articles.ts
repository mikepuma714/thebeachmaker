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
  urlPath: string;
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
      i += 1;
      const objectItems: Record<string, string>[] = [];
      const stringItems: string[] = [];
      let current: Record<string, string> | null = null;
      let mode: "objects" | "strings" | null = null;

      while (
        i < lines.length &&
        (lines[i].startsWith(" ") || lines[i].startsWith("-") || lines[i].trim() === "")
      ) {
        const itemLine = lines[i];
        if (!itemLine.trim()) {
          i += 1;
          continue;
        }
        const objectStart = itemLine.match(/^\s*-\s+([A-Za-z0-9_]+):\s*(.*)$/);
        const nested = itemLine.match(/^\s+([A-Za-z0-9_]+):\s*(.*)$/);
        const stringItem = itemLine.match(/^\s*-\s+(.+)$/);

        if (objectStart) {
          mode = "objects";
          current = { [objectStart[1]]: parseScalar(objectStart[2]) };
          objectItems.push(current);
        } else if (nested && current && mode === "objects") {
          current[nested[1]] = parseScalar(nested[2]);
        } else if (stringItem && !objectStart) {
          mode = "strings";
          stringItems.push(parseScalar(stringItem[1]));
          current = null;
        }
        i += 1;
      }

      data[key] = mode === "strings" ? stringItems : objectItems;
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

function asStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function slugFromFilename(filename: string) {
  const base = filename.replace(/\.mdx?$/, "");
  return base.replace(/^\d{4}-\d{2}-\d{2}-/, "");
}

function toArticle(filename: string, raw: string): Article | null {
  const { data, body } = parseFrontmatter(raw);
  const slug = asString(data.slug) || slugFromFilename(filename);
  const title = asString(data.title);
  if (!title || !slug) return null;

  const keywords = [
    ...asStringList(data.target_keywords),
    ...asStringList(data.keywords),
  ].filter((item, index, all) => all.indexOf(item) === index);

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
    asString(data.datePublished) ||
    asString(data.publishedAt) ||
    asString(data.date);
  const updatedAt =
    asString(data.dateModified) ||
    asString(data.updatedAt) ||
    publishedAt;
  const urlPath = asString(data.url_path) || `/insights/${slug}`;

  return {
    title,
    slug,
    description: asString(data.meta_description) || asString(data.description),
    publishedAt,
    updatedAt,
    author: asString(data.author, "The Beachmaker"),
    category: asString(data.category, "Journal"),
    image: asString(data.image),
    urlPath,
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
    .filter((file) => (file.endsWith(".md") || file.endsWith(".mdx")) && file.toLowerCase() !== "readme.md");
  const articles = files
    .map((file) => toArticle(file, fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")))
    .filter((article): article is Article => article !== null);
  return articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getArticle(slug: string): Promise<Article | null> {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}
