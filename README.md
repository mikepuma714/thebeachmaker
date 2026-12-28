# The Beachmaker

Website redesign for The Beachmaker, Autograph Collection Residences in Madeira Beach, Florida.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Articles

Journal posts live in `content/articles` as Markdown files. Each file needs frontmatter:

- `title`
- `slug`
- `description`
- `publishedAt`
- `updatedAt`
- `author`
- `category`
- `keywords`
- optional `faq` list with `question` and `answer`

A new `.md` file in that folder is published at `/articles/[slug]` on the next build.

## Content guardrails

Do not publish unconfirmed prices, completion dates, rental splits, fees, street address, operator details, deposit amounts, or sales percentages. Keep the Section 718.503 disclosure and the renderings disclaimer in the footer.

The inquiry form validates submissions and confirms them on screen. It does not yet forward messages to a sales inbox or CRM.
