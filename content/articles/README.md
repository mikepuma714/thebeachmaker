# Beachmaker insights pipeline

Drop a Markdown (`.md` or `.mdx`) file in this folder. On the next build, Next.js loads it automatically into `/insights` and `/articles` — **no TypeScript edits required**.

## Frontmatter contract

```yaml
---
title: Owning at The Beachmaker in Madeira Beach
slug: owning-at-the-beachmaker-madeira-beach
description: One- or two-sentence summary for search and social.
datePublished: 2026-12-28
dateModified: 2026-12-28
author: The Beachmaker
category: Ownership
image: /images/exterior-gulf-side-sunset-hero.webp
keywords: [The Beachmaker, Madeira Beach, Autograph Collection]
faq:
  - question: Example question?
    answer: Forty-to-sixty-word answer that can also appear in FAQPage JSON-LD.
---

Article body in Markdown…
```

### Field notes

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Headline |
| `slug` | yes | URL segment under `/insights/[slug]` |
| `description` / `meta_description` | yes | Meta description (either key works) |
| `date` / `datePublished` / `publishedAt` | yes | ISO date (`YYYY-MM-DD`) |
| `dateModified` / `updatedAt` | no | Defaults to publish date |
| `author` | no | Defaults to `The Beachmaker` |
| `category` | no | Defaults to `Journal` |
| `image` | no | Absolute site path for Article JSON-LD / OG |
| `url_path` | no | Canonical path hint (routing still uses `slug`) |
| `keywords` / `target_keywords` | no | Array or comma-separated string (merged) |
| `faq` | no | Optional `{ question, answer }` list → FAQPage JSON-LD |

## Public-copy guardrail

Do **not** hardcode completion years (e.g. 2027 / 2028 / Q1 2026), starting prices, or owner revenue-split percentages in article body or FAQ answers. Invite readers to ask the Beachmaker Concierge or sales team for current pricing, schedule, and third-party projections.
