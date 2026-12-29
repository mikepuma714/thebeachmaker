"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FOOTPRINTS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  side: i % 2 === 0 ? "left" : "right",
  top: 6 + i * 6.5,
  rotate: i % 2 === 0 ? -18 : 16,
}));

/** Desktop sand strip with scrubbed footprints; mobile: thin edge between chapters. */
export function SandJourney() {
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      strip.querySelectorAll<HTMLElement>("[data-footprint]").forEach((el) => {
        el.style.opacity = "0.55";
      });
      return;
    }

    const prints = strip.querySelectorAll<HTMLElement>("[data-footprint]");
    gsap.set(prints, { opacity: 0, y: 12, scale: 0.92 });

    const triggers = Array.from(prints).map((print, index) =>
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: () => `${(index / prints.length) * 85}% top`,
        end: () => `${((index + 1) / prints.length) * 90}% top`,
        scrub: 0.45,
        onUpdate: (self) => {
          gsap.set(print, {
            opacity: Math.min(0.7, self.progress * 1.2),
            y: 12 * (1 - self.progress),
            scale: 0.92 + self.progress * 0.08,
          });
        },
      }),
    );

    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <>
      {/* Desktop vertical sand strip — right edge, never over text */}
      <aside
        ref={stripRef}
        aria-hidden="true"
        data-sand-journey
        className="pointer-events-none fixed right-0 top-0 z-[15] hidden h-screen w-[72px] lg:block xl:w-[88px]"
      >
        <div
          className="absolute inset-0 opacity-90"
          style={{
            background:
              "linear-gradient(180deg, #e8d9c0 0%, #d9c4a0 22%, #cbb289 48%, #d4bc96 72%, #e2d0b0 100%)",
            boxShadow: "inset 6px 0 14px rgba(60,45,30,0.12)",
          }}
        />
        <div
          className="absolute inset-0 opacity-40 mix-blend-multiply"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
            backgroundSize: "120px 120px",
          }}
        />
        {FOOTPRINTS.map((fp) => (
          <img
            key={fp.id}
            data-footprint
            src="/images/brand/footprint.svg"
            alt=""
            className="absolute w-9 xl:w-10"
            style={{
              top: `${fp.top}%`,
              left: fp.side === "left" ? "10%" : "42%",
              transform: `rotate(${fp.rotate}deg)`,
              filter: "drop-shadow(0 2px 3px rgba(40,30,20,0.25))",
            }}
          />
        ))}
      </aside>

      {/* Mobile: thin sand edge only */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-0 top-0 z-[15] h-screen w-[6px] bg-gradient-to-b from-[#e8d9c0] via-[#cbb289] to-[#e2d0b0] opacity-80 lg:hidden"
      />
    </>
  );
}

export function SandChapterBreak() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto my-2 flex h-10 max-w-xs items-center justify-center gap-8 lg:hidden"
    >
      <img
        src="/images/brand/footprint.svg"
        alt=""
        className="h-8 w-auto -rotate-[16deg] opacity-50"
      />
      <img
        src="/images/brand/footprint.svg"
        alt=""
        className="h-8 w-auto rotate-[14deg] opacity-50"
      />
    </div>
  );
}
