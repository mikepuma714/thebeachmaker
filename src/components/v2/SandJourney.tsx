"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FOOTPRINT_COUNT = 10;

/**
 * La Vida vine analogue: left shoreline strip grows via scroll-scrubbed mask
 * only within the process/ownership journey (after the hero). Live water loop
 * plays inside the sticky strip; photographic footprints press in one by one.
 */
export function ShorelineJourney({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const mask = maskRef.current;
    const video = videoRef.current;
    if (!section || !mask) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;

    if (reduced || !desktop) {
      gsap.set(mask, { clipPath: "inset(0 0 0 0)" });
      section.querySelectorAll<HTMLElement>("[data-footprint]").forEach((el) => {
        el.style.opacity = "0.55";
      });
      return;
    }

    // Start fully masked (nothing visible); grow downward like La Vida vine
    gsap.set(mask, { clipPath: "inset(0 0 100% 0)" });
    const prints = section.querySelectorAll<HTMLElement>("[data-footprint]");
    gsap.set(prints, { opacity: 0, scale: 0.86, y: 10 });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
          onEnter: () => {
            void video?.play().catch(() => undefined);
          },
          onEnterBack: () => {
            void video?.play().catch(() => undefined);
          },
          onLeave: () => {
            video?.pause();
          },
          onLeaveBack: () => {
            video?.pause();
          },
        },
      });

      // Soft feathered leading edge via gradient mask + clip-path scrub
      tl.to(
        mask,
        {
          clipPath: "inset(0 0 0% 0)",
          ease: "none",
          duration: 1,
        },
        0,
      );

      prints.forEach((print, index) => {
        const start = 0.08 + (index / prints.length) * 0.82;
        tl.to(
          print,
          {
            opacity: 0.72,
            scale: 1,
            y: 0,
            duration: 0.08,
            ease: "none",
          },
          start,
        );
      });
    }, section);

    // Try autoplay once in view
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) void video?.play().catch(() => undefined);
          else video?.pause();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(section);

    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="ownership-journey"
      className="shoreline-journey relative"
      data-shoreline-journey
    >
      {/* Desktop sticky shoreline — LEFT. Wide enough for water + sand to read. */}
      <aside
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-[132px] lg:block xl:w-[152px]"
      >
        <div className="sticky top-0 h-[100svh] h-[100dvh] w-full">
          <div
            ref={maskRef}
            className="relative h-full w-full overflow-hidden"
            style={{
              clipPath: "inset(0 0 100% 0)",
              WebkitMaskImage:
                "linear-gradient(to bottom, #000 0%, #000 86%, transparent 100%)",
              maskImage: "linear-gradient(to bottom, #000 0%, #000 86%, transparent 100%)",
            }}
          >
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover object-left"
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              poster="/images/brand/shoreline-poster.webp"
            >
              <source src="/media/shoreline-loop.webm" type="video/webm" />
              <source src="/media/shoreline-loop.mp4" type="video/mp4" />
            </video>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/20 via-black/5 to-transparent" />

            {Array.from({ length: FOOTPRINT_COUNT }, (_, i) => {
              const side = i % 2 === 0 ? "left" : "right";
              const src =
                side === "left"
                  ? `/images/brand/footprint-${String((i % 4) * 2 + 1).padStart(2, "0")}.png`
                  : `/images/brand/footprint-${String((i % 4) * 2 + 2).padStart(2, "0")}.png`;
              return (
                <img
                  key={i}
                  data-footprint
                  src={src}
                  alt=""
                  className="absolute w-[52px] xl:w-[58px]"
                  style={{
                    top: `${7 + i * 8.8}%`,
                    left: side === "left" ? "48%" : "58%",
                    transform: `rotate(${side === "left" ? -16 : 14}deg)`,
                    filter: "drop-shadow(0 4px 5px rgba(40,28,14,0.35))",
                  }}
                />
              );
            })}
          </div>
        </div>
      </aside>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[12px] overflow-hidden opacity-95 lg:hidden"
      >
        <img
          src="/images/brand/shoreline-poster.webp"
          alt=""
          className="h-full w-[132px] max-w-none object-cover object-left"
        />
      </div>

      <div className="relative pl-3 lg:pl-[132px] xl:pl-[152px]">{children}</div>
    </section>
  );
}

/** Mobile chapter break with photographic footprints between major beats. */
export function SandChapterBreak() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto my-3 flex h-12 max-w-xs items-center justify-center gap-10 lg:hidden"
    >
      <img
        src="/images/brand/footprint-left.png"
        alt=""
        className="h-10 w-auto -rotate-[16deg] opacity-55"
      />
      <img
        src="/images/brand/footprint-right.png"
        alt=""
        className="h-10 w-auto rotate-[14deg] opacity-55"
      />
    </div>
  );
}

/** @deprecated Use ShorelineJourney — kept as no-op so old imports don't crash. */
export function SandJourney() {
  return null;
}
