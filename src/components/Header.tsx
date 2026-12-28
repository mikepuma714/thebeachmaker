"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useInquiry } from "@/components/InquiryProvider";
import { TextWithUsModal } from "@/components/TextWithUsModal";
import { TEXT_INSTANT_SMS_HREF } from "@/lib/site-contact";
import { NAV } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const { openInquiry } = useInquiry();
  const [scrolledPast, setScrolledPast] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [textOpen, setTextOpen] = useState(false);
  const menuOpen = menuFor === pathname;
  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => {
      const intro = document.getElementById("intro");
      if (!intro) {
        setScrolledPast(window.scrollY > 40);
        return;
      }
      const threshold = intro.offsetTop + intro.offsetHeight - window.innerHeight * 0.35;
      setScrolledPast(window.scrollY > threshold);
    };
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  const solid = !isHome || scrolledPast;
  const light = !solid && !menuOpen;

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
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="The Beachmaker home">
            <Image
              src={light ? "/images/brand/emblem-gold.svg" : "/images/brand/emblem-dark.svg"}
              alt=""
              width={36}
              height={42}
              unoptimized
              className="h-10 w-auto"
            />
            <span className="block">
              <span className="block font-serif text-[15px] tracking-[0.14em]">THE BEACHMAKER</span>
              <span
                className={`block text-[10px] uppercase tracking-[0.22em] ${light ? "text-ivory/75" : "text-ink-soft"}`}
              >
                Madeira Beach
              </span>
            </span>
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

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile: instant native SMS to Mike — no modal. */}
            <a
              href={TEXT_INSTANT_SMS_HREF}
              data-text-with-us
              data-text-with-us-mobile
              className={`inline-flex px-3 py-2 text-[11px] uppercase tracking-[0.16em] md:hidden ${
                light
                  ? "border border-[#94795D] bg-[#94795D]/20 text-ivory"
                  : "border border-[#94795D] text-[#1D252D]"
              }`}
            >
              Text With Us
            </a>
            {/* Desktop: Scan-to-text QR modal (no web form). */}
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
            <button
              type="button"
              onClick={() => openInquiry()}
              className={`hidden px-4 py-2 text-[11px] uppercase tracking-[0.18em] sm:inline-flex ${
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
              aria-controls="mobile-nav"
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

        {menuOpen ? (
          <div
            id="mobile-nav"
            className="max-h-[min(70vh,520px)] overflow-y-auto overscroll-contain border-t border-ink/10 bg-linen px-5 py-5 text-ink xl:hidden"
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
          >
            <nav className="flex flex-col gap-4" aria-label="Mobile">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm uppercase tracking-[0.16em]"
                  onClick={() => setMenuFor(null)}
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={TEXT_INSTANT_SMS_HREF}
                data-text-with-us-mobile-menu
                onClick={() => setMenuFor(null)}
                className="mt-2 border border-[#94795D] px-4 py-3 text-center text-xs uppercase tracking-[0.18em] text-[#1D252D]"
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
            </nav>
          </div>
        ) : null}
      </header>
      <TextWithUsModal open={textOpen} onClose={() => setTextOpen(false)} />
    </>
  );
}
