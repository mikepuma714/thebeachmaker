"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useInquiry } from "@/components/InquiryProvider";
import { TextWithUsModal } from "@/components/TextWithUsModal";
import { lockPageScroll } from "@/lib/page-scroll-lock";
import { TEXT_INSTANT_SMS_HREF } from "@/lib/site-contact";
import { NAV } from "@/lib/site";

const MENU_PREVIEWS: Record<string, { src: string; alt: string }> = {
  "/#available": {
    src: "/images/floorplans/floorplan-king-suite-a.webp",
    alt: "Available Residences floor plan",
  },
  "/#how-to-buy": {
    src: "/images/suite-king-living-area.webp",
    alt: "How buying works",
  },
  "/#ownership": {
    src: "/images/exterior-front-arrival.webp",
    alt: "Arrival at The Beachmaker",
  },
  "/#penthouses": {
    src: "/images/suite-king-bedroom.webp",
    alt: "Private Residence bedroom",
  },
  "/#amenities": {
    src: "/images/exterior-gulf-side-pool-deck.webp",
    alt: "Pool amenities",
  },
  "/#faq": {
    src: "/images/exterior-gulf-side-sunset-hero.webp",
    alt: "Buyer FAQ",
  },
  "/#guides": {
    src: "/images/beach-dune-path.webp",
    alt: "Buyer guides",
  },
  "/insights": {
    src: "/images/exterior-gulf-side-sunset-hero.webp",
    alt: "Gulf-side sunset",
  },
};

export function Header() {
  const pathname = usePathname();
  const { openInquiry } = useInquiry();
  const [scrolledPast, setScrolledPast] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [textOpen, setTextOpen] = useState(false);
  const [hoverPreview, setHoverPreview] = useState<string | null>(null);
  const menuOpen = menuFor === pathname;
  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => {
      const intro = document.getElementById("intro");
      const scroller = document.getElementById("page-scroll");
      const y = scroller && document.documentElement.classList.contains("is-touch-scroll")
        ? scroller.scrollTop
        : window.scrollY;
      if (!intro) {
        setScrolledPast(y > 40);
        return;
      }
      // Stay translucent over the pinned dark hero (suite pricing included).
      // Switch to solid linen only once we've nearly left #intro.
      // Threshold only — never setState on continuous progress (avoids iOS vibration).
      const exitFlag = document.documentElement.dataset.heroExit === "1";
      const threshold = intro.offsetTop + intro.offsetHeight - window.innerHeight * 0.12;
      const next = exitFlag || y > threshold;
      setScrolledPast((prev) => (prev === next ? prev : next));
    };
    const frame = window.requestAnimationFrame(onScroll);
    const scroller = document.getElementById("page-scroll");
    window.addEventListener("scroll", onScroll, { passive: true });
    scroller?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      scroller?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (!menuOpen) return;
    return lockPageScroll();
  }, [menuOpen]);

  const solid = !isHome || scrolledPast;
  const light = !solid && !menuOpen;
  const preview = hoverPreview ? MENU_PREVIEWS[hoverPreview] : null;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          light
            ? "bg-transparent text-ivory"
            : "border-b border-ink/10 bg-linen/95 text-ink backdrop-blur"
        }`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-linen focus:px-3 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-5 md:px-8">
          <Link href="/" className="flex min-w-0 shrink items-center" aria-label="The Beachmaker home">
            <Image
              src={light ? "/images/brand/logo-lockup-light.png" : "/images/brand/logo-lockup-dark.png"}
              alt="The Beachmaker — Madeira Beach · Autograph Collection Hotels · Marriott-Branded Residences"
              width={678}
              height={480}
              priority
              className="h-[44px] w-auto object-contain object-left sm:h-[56px] md:h-[62px]"
            />
          </Link>

          <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[11px] uppercase tracking-[0.16em] ${
                  light ? "text-ivory/85 hover:text-ivory" : "text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Mobile: compact icon — never wraps over the brand */}
            <a
              href={TEXT_INSTANT_SMS_HREF}
              data-text-with-us
              data-text-with-us-mobile
              aria-label="Text with us"
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center md:hidden ${
                light
                  ? "border border-[#94795D] bg-[#94795D]/20 text-ivory"
                  : "border border-[#94795D] text-[#1D252D]"
              }`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="block"
              >
                <path
                  d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H9l-4 3.5V6.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 9.5h8M8 12.5h5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </a>
            <button
              type="button"
              onClick={() => setTextOpen(true)}
              data-text-with-us
              data-text-with-us-desktop
              className={`hidden px-3 py-2 text-[11px] uppercase tracking-[0.16em] md:inline-flex ${
                light
                  ? "border border-[#94795D] bg-[#94795D]/20 text-ivory hover:bg-[#94795D] hover:text-[#1D252D]"
                  : "border border-[#94795D] text-[#1D252D] hover:bg-[#94795D] hover:text-[#E7E0D0]"
              }`}
            >
              Text With Us
            </button>
            {/* Always-visible Inquire */}
            <button
              type="button"
              onClick={() => openInquiry()}
              className={`inline-flex px-3 py-2 text-[11px] uppercase tracking-[0.14em] sm:px-4 sm:tracking-[0.18em] ${
                light
                  ? "border border-ivory/70 text-ivory hover:bg-ivory hover:text-ink"
                  : "cta-ink"
              }`}
            >
              Inquire
            </button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center xl:hidden"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuFor((value) => (value === pathname ? null : pathname))}
            >
              <span className="sr-only">Menu</span>
              <span className="flex flex-col gap-1.5">
                <span className={`block h-px w-5 ${light ? "bg-ivory" : "bg-ink"}`} />
                <span className={`block h-px w-5 ${light ? "bg-ivory" : "bg-ink"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Clip-path wipe menu */}
      <div
        id="site-menu"
        className={`fixed inset-0 z-[60] xl:hidden ${menuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!menuOpen}
      >
        <div
          className="absolute inset-0 bg-linen text-ink transition-[clip-path] duration-500 ease-out"
          style={{
            clipPath: menuOpen ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
          }}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
        >
          <div className="mx-auto flex h-full max-w-7xl flex-col px-5 pb-10 pt-24 md:px-8 md:flex-row md:items-stretch md:gap-10">
            <nav className="flex flex-1 flex-col justify-center gap-5" aria-label="Site menu">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="font-serif text-3xl text-ink transition hover:text-[#1D252D] md:text-4xl"
                  onMouseEnter={() => setHoverPreview(item.href)}
                  onFocus={() => setHoverPreview(item.href)}
                  onClick={() => setMenuFor(null)}
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={TEXT_INSTANT_SMS_HREF}
                  data-text-with-us-mobile-menu
                  onClick={() => setMenuFor(null)}
                  className="border border-[#94795D] px-4 py-3 text-center text-xs uppercase tracking-[0.18em] text-[#1D252D]"
                >
                  Text With Us
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMenuFor(null);
                    openInquiry();
                  }}
                  className="cta-ink px-4 py-3 text-xs uppercase tracking-[0.18em]"
                >
                  Inquire
                </button>
              </div>
            </nav>
            <div className="relative mt-8 hidden min-h-[220px] flex-1 overflow-hidden md:mt-0 md:block">
              {preview ? (
                <Image
                  src={preview.src}
                  alt={preview.alt}
                  fill
                  sizes="40vw"
                  className="object-cover transition-opacity duration-300"
                />
              ) : (
                <Image
                  src="/images/exterior-gulf-side-sunset-hero.webp"
                  alt=""
                  fill
                  sizes="40vw"
                  className="object-cover opacity-80"
                />
              )}
            </div>
          </div>
          <button
            type="button"
            className="absolute right-5 top-6 text-xs uppercase tracking-[0.18em] text-ink md:right-8"
            onClick={() => setMenuFor(null)}
          >
            Close
          </button>
        </div>
      </div>

      <TextWithUsModal open={textOpen} onClose={() => setTextOpen(false)} />
    </>
  );
}
