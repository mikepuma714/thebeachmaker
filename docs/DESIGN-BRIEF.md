# The Beachmaker — Website Redesign Design Brief (for build)

Prepared Mon Dec 28, 2026 (ET) by Beachmaker Web & Dev. Assets: `web-assets-bundle.tar.gz` (contains `public/` + `MANIFEST.json`). Every file's path, size, category and alt text is in `MANIFEST.json`.

## Goal
Fresh Next.js site on a NEW GitHub repo + NEW Vercel project (preview first; Mike moves thebeachmaker.com over only after approval). Do not touch the existing `mpuma0607/beachmaker` repo or the live site.
Design = the clean, buyer-first, conversion-focused structure of smartcoastalassets.com + the Design Poole editorial look from the marketing deck (see ref-pages).

## Visual direction (Design Poole deck)
- Ground: warm linen ~#E7E0D0 (deck background). Dark: Bathysmal #1D252D. Accent: Goldsands/bronze #94795D. Supporting: Roseate #D3BBA8, Derecho #4F758B, Pebble #D7D2CB.
- Brand guide palette also lists Terrace #D1E0D7, Bay Pines #5C7F71, Sunglitter #FDD086, Redington #CD545B. Stay inside the palette.
- Type: deck uses Baskerville Display PT (serif, caps + italic) for headlines and DM Sans for body/labels. Brand guide specifies Halvar Engschrift + Ridley Grotesk (commercial; web license unconfirmed). Recommended: "Libre Baskerville" or "Cormorant Garamond" + "DM Sans" via next/font/google unless licensed files are supplied.
- Editorial rhythm: generous cream margins, thin rules, hairline tables, large rectangular imagery, italic serif section titles. Tagline in deck: "The glamour of your everyday". Brand essence: "Laid back luxury."
- Logos: `/images/brand/logo-full-dark.png` (dark ink, for light backgrounds), `logo-full-white.png` (for dark backgrounds/hero), `logo-full-gold.png`; SVG emblem + stacked wordmark variants in same folder. Logos are transparent PNGs, trimmed.

## Scroll intro ("journey") — desktop
Pinned canvas sequence, ~3–4 viewport heights of scroll total, scrubbed by scroll position:
1. Stage 1 — `/scroll-frames/frame-001.webp` … `frame-028.webp` (28 frames, 1280×720): Gulf-side golden-hour aerial, slow dolly toward the resort. frame-001 matches the hero poster.
2. Stage 2 — `frame-029.webp` … `frame-052.webp` (24 frames): push into a double-queen guest room toward the balcony/glass doors. Crossfade stage 1 → 2 over ~3 frames in canvas (draw previous frame, then next with increasing globalAlpha).
3. Stage 3 — crossfade from frame-052 into the sunset beach: `beach-zoom-001.webp` … `beach-zoom-008.webp` (subtle Ken Burns push, 1280×720), or use the crisp `beach-sunset.webp` (1920×1080) with a CSS/canvas scale. `beach-day.webp` is the daytime alternate.
Then release the pin into the normal page layout.
- LCP: render `/images/hero-poster.webp` (1920×1080, ~155 KB) as a priority next/image behind/under the canvas; start loading frames after hero paint (e.g. requestIdleCallback), decode progressively, draw nearest loaded frame.
- Headline + primary inquiry CTA visible on frame one. "Skip intro" link jumps past the pinned section.
- Mobile / prefers-reduced-motion: no scrubbing; static hero poster (or a short crossfade of 3 stills: frame-001, frame-052, beach-sunset) then normal content.
- Canvas: cover-fit drawing (like object-fit: cover), devicePixelRatio capped at 2, requestAnimationFrame + lerp for smoothing.

## Suggested page structure (smartcoastalassets style)
Home: scroll intro → overview/proof points → residences & floor plans (5 types) → Level 8 residences + 3 interior schemes → amenities → Madeira Beach & John's Pass → Founders Club → purchase process → FAQ (FAQPage schema) → inquiry form. Plus /residences, /amenities, /floor-plans, /level-8-residences, /founders-club, /madeira-beach, /faq, /contact, /blog (articles from /workspace/beachmaker/content/).
Keyword/landing specs and schema recommendations: /workspace/beachmaker/research/03-landing-page-specs-and-schema.md and 02-keyword-clusters-and-ai-queries.md.

## Verified content (from thebeachmaker.com)
- "The Beachmaker, Autograph Collection Residences", Madeira Beach, Florida; preconstruction.
- "161 Exclusive Residences and 10 Ultra-Luxury Private Homes".
- Residence types: King Suite, Double Queen Suite, Cabana Suite, 1 Bedroom Villa Suite, Hospitality Suite.
- Amenities: Cozina fine dining; Bom Bom Pool Bar & Restaurant; Lobby Bar and Lounge; Archies Bodega Coffee House; two pools (adult club + family); two event venues (~200 and ~100 guests).
- Just a mile from John's Pass.
- Founders Club: exclusive membership for early owners — first selection of residences, luxury furniture package, full access to amenities.
- Process: select residence → reserve with refundable deposit → purchase deposit → close.
- Level 8 (deck): units 801–810; deck page 4 lists unit square footages. Three interior schemes: A Whitewashed Driftwood, B Forest Storm, C Sand Comber.

## Do NOT publish without Mike's confirmation
Prices, completion date (2027 vs 2028 conflict), rental revenue split, condo fees, street address, hotel operator, deposit amounts, sales-progress percentages, ROI/DSCR projections. Keep the existing §718.503 Florida disclosure language and renderings disclaimer.

## SEO/technical basics
Self-referencing canonicals, og:image (hero), LodgingBusiness/Hotel or appropriate schema per research docs, sitemap, robots, next/image for all photos, descriptive alt text from MANIFEST.json.
