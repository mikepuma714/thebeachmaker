"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useInquiry } from "@/components/InquiryProvider";
import { NAV } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const { openInquiry } = useInquiry();
  const [scrolledPast, setScrolledPast] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        light ? "bg-transparent text-white" : "border-b border-bathysmal/10 bg-linen/95 text-bathysmal backdrop-blur"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-linen focus:px-3 focus:py-2 focus:text-bathysmal"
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
            <span className={`block text-[10px] uppercase tracking-[0.22em] ${light ? "text-white/75" : "text-bathysmal/60"}`}>
              Madeira Beach
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-[11px] uppercase tracking-[0.18em] ${light ? "text-white/85 hover:text-white" : "text-bathysmal/75 hover:text-bathysmal"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openInquiry()}
            className={`hidden px-4 py-2 text-[11px] uppercase tracking-[0.18em] sm:inline-flex ${
              light ? "border border-white/70 text-white hover:bg-white hover:text-bathysmal" : "bg-bathysmal text-linen hover:bg-goldsands"
            }`}
          >
            Inquire
          </button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuFor((value) => (value === pathname ? null : pathname))}
          >
            <span className="sr-only">Menu</span>
            <span className="flex flex-col gap-1.5">
              <span className={`block h-px w-5 ${light ? "bg-white" : "bg-bathysmal"}`} />
              <span className={`block h-px w-5 ${light ? "bg-white" : "bg-bathysmal"}`} />
            </span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div id="mobile-nav" className="border-t border-bathysmal/10 bg-linen px-5 py-5 text-bathysmal lg:hidden">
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
            <button
              type="button"
              onClick={() => {
                setMenuFor(null);
                openInquiry();
              }}
              className="mt-2 bg-bathysmal px-4 py-3 text-xs uppercase tracking-[0.18em] text-linen"
            >
              Inquire
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
