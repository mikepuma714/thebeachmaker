import Link from "next/link";

export type BuyerGuideItem = {
  href: string;
  title: string;
  description: string;
};

export const PRIMARY_BUYER_GUIDES: BuyerGuideItem[] = [
  {
    href: "/condo-hotel-ownership",
    title: "Condo-Hotel Ownership",
    description: "Fee-simple Residences, personal-use days, and the Autograph Collection program.",
  },
  {
    href: "/investment-financing",
    title: "Investing & Financing",
    description: "Deposit schedule, condo-hotel lending concepts, and Florida reserve context.",
  },
  {
    href: "/1031-exchange",
    title: "1031 Exchange",
    description: "Like-kind exchange basics, timing, and questions for your tax advisor.",
  },
  {
    href: "/madeira-beach-short-term-rentals",
    title: "Madeira Beach & STRs",
    description: "John's Pass demand and why purpose-built condo-hotel ownership differs.",
  },
];

export function BuyerGuides({
  items = PRIMARY_BUYER_GUIDES,
  tone = "dark",
  eyebrow = "Buyer Guides",
  intro = "Go deeper on ownership, financing, exchanges, and Madeira Beach — written for buyers and brokers.",
  className = "",
}: {
  items?: readonly BuyerGuideItem[];
  tone?: "dark" | "light";
  eyebrow?: string;
  intro?: string;
  className?: string;
}) {
  const isDark = tone === "dark";
  return (
    <div className={className} data-buyer-guides>
      <p
        className={`text-[11px] uppercase tracking-[0.2em] ${
          isDark ? "text-champagne" : "text-bronze"
        }`}
      >
        {eyebrow}
      </p>
      <p className={`mt-3 max-w-2xl text-sm leading-7 ${isDark ? "text-ivory/78" : "text-ink-soft"}`}>
        {intro}
      </p>
      <ul
        className={`mt-6 grid gap-3 sm:grid-cols-2 ${items.length > 2 ? "xl:grid-cols-4" : ""}`}
      >
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`group flex min-h-11 items-start justify-between gap-4 border px-4 py-4 transition-colors ${
                isDark
                  ? "border-white/15 bg-bathysmal-mid/80 hover:border-champagne/60 hover:bg-bathysmal-mid"
                  : "border-ink/15 bg-ivory/60 hover:border-bronze/50 hover:bg-ivory"
              }`}
            >
              <span className="min-w-0">
                <span
                  className={`block font-serif text-lg leading-snug ${
                    isDark ? "text-ivory" : "text-ink"
                  }`}
                >
                  {item.title}
                </span>
                <span
                  className={`mt-1.5 block text-sm leading-6 ${
                    isDark ? "text-ivory/70" : "text-ink-soft"
                  }`}
                >
                  {item.description}
                </span>
              </span>
              <span
                aria-hidden
                className={`mt-1 shrink-0 text-base transition-transform group-hover:translate-x-0.5 ${
                  isDark ? "text-champagne" : "text-bronze"
                }`}
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
