"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AMENITY_SHOWCASE } from "@/lib/site";
import { trackStickyProgress, useStickyScrollMode, usesStickyScroll } from "@/lib/sticky-scroll";

gsap.registerPlugin(ScrollTrigger);

const SLIDE_COUNT = AMENITY_SHOWCASE.length;

function activeFromProgress(progress: number) {
  if (SLIDE_COUNT <= 1) return 0;
  return Math.min(SLIDE_COUNT - 1, Math.round(progress * (SLIDE_COUNT - 1)));
}

function labelFor(index: number) {
  return `${String(index + 1).padStart(2, "0")} / ${String(SLIDE_COUNT).padStart(2, "0")}`;
}

export function AmenityWipe({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);
  const mode = useStickyScrollMode();

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const panels = gsap.utils.toArray<HTMLElement>(".amenity-wipe-panel", root);
    const medias = gsap.utils.toArray<HTMLElement>(".amenity-wipe-media", root);
    if (!panels.length) return;

    const copies = gsap.utils.toArray<HTMLElement>("[data-amenity-copy]", root);
    const label = root.querySelector<HTMLElement>("[data-amenity-label]");
    let active = 0;
    const showCopy = (progress: number) => {
      const next = activeFromProgress(progress);
      if (next === active) return;
      copies[active]?.setAttribute("data-active", "false");
      copies[next]?.setAttribute("data-active", "true");
      active = next;
      const item = AMENITY_SHOWCASE[next];
      if (label) label.textContent = labelFor(next);
      root.dataset.amenityActive = String(next);
      root.dataset.amenityActiveSrc = item.image.src;
      root.dataset.amenityActiveTitle = item.title;
    };

    const sticky = usesStickyScroll();
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const perSlide = desktop ? 32 : 26;
    let stop = () => {};

    const ctx = gsap.context(() => {
      panels.forEach((panel, index) => {
        if (index === 0) {
          gsap.set(panel, { clipPath: "inset(0 0 0 0%)", zIndex: 1, force3D: true });
          gsap.set(medias[index], { scale: 1, force3D: true });
        } else {
          gsap.set(panel, { clipPath: "inset(0 0 0 100%)", zIndex: index + 1, force3D: true });
          gsap.set(medias[index], { scale: 1.04, force3D: true });
        }
      });

      const tl = sticky
        ? gsap.timeline({ paused: true })
        : gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: () => `+=${Math.max(SLIDE_COUNT, 1) * perSlide}%`,
              pin: pin,
              pinType: "fixed",
              scrub: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => showCopy(self.progress),
            },
          });

      for (let i = 1; i < panels.length; i += 1) {
        const start = (i - 1) / (panels.length - 1);
        tl.fromTo(
          panels[i],
          { clipPath: "inset(0 0 0 100%)" },
          { clipPath: "inset(0 0 0 0%)", ease: "none", duration: 1 / (panels.length - 1) },
          start,
        );
        tl.fromTo(
          medias[i],
          { scale: 1.04 },
          { scale: 1, ease: "none", duration: 1 / (panels.length - 1), force3D: true },
          start,
        );
      }

      if (sticky) {
        stop = trackStickyProgress(root, pin, (progress) => {
          tl.progress(progress);
          showCopy(progress);
        });
      }
    }, root);

    return () => {
      stop();
      ctx.revert();
      showCopy(0);
    };
  }, [reduced, mode]);

  if (reduced) {
    return (
      <div className={className} data-amenity-mode="stack">
        <ul className="grid gap-8 sm:grid-cols-2">
          {AMENITY_SHOWCASE.map((item, index) => (
            <li key={item.title} data-amenity-slide={index} data-amenity-src={item.image.src}>
              <div className="relative aspect-[16/10] overflow-x-clip bg-bathysmal-mid">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  sizes="(min-width: 640px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
              <h3 className="mt-4 font-serif text-2xl text-ivory">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ivory/75">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const current = AMENITY_SHOWCASE[0];

  return (
    <div
      ref={rootRef}
      className={`amenity-wipe-stage ${className}`}
      data-amenity-mode="wipe"
      style={{ "--amenity-slides": SLIDE_COUNT } as CSSProperties}
      data-amenity-active={0}
      data-amenity-active-src={current.image.src}
      data-amenity-active-title={current.title}
    >
      <div
        ref={pinRef}
        className="amenity-wipe-pin relative flex min-h-[100svh] flex-col overflow-x-clip overflow-y-hidden md:flex-row md:items-stretch"
      >
        {/* Copy sits ABOVE the photo on mobile / BESIDE on desktop — never overlaid on imagery */}
        <aside className="relative z-20 shrink-0 border-b border-ivory/10 bg-bathysmal px-5 pb-5 pt-[max(5.5rem,env(safe-area-inset-top)+4.25rem)] md:flex md:w-[min(40vw,480px)] md:flex-col md:justify-center md:border-b-0 md:border-r md:border-ivory/10 md:bg-bathysmal/92 md:px-10 md:py-16 md:pt-16 md:backdrop-blur-sm">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne" data-amenity-label>
            {labelFor(0)}
          </p>
          {/* All copy shares one cell, so swapping slides never resizes the photo frame. */}
          <div className="grid">
            {AMENITY_SHOWCASE.map((item, index) => (
              <div
                key={item.title}
                className="[grid-area:1/1] data-[active=false]:invisible"
                data-amenity-copy
                data-active={index === 0 ? "true" : "false"}
              >
                <h3
                  className="mt-2 font-serif text-2xl leading-tight text-ivory md:mt-4 md:text-3xl lg:text-4xl"
                  data-amenity-title
                >
                  {item.title}
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-ivory/78 md:mt-5 md:leading-7">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </aside>

        <div
          className="relative min-h-0 min-w-0 flex-1 overflow-clip bg-bathysmal-mid"
          data-amenity-frame
        >
          {AMENITY_SHOWCASE.map((item, index) => (
            <article
              key={item.title}
              className="amenity-wipe-panel absolute inset-0 overflow-x-clip"
              data-amenity-slide={index}
              data-amenity-src={item.image.src}
              data-amenity-alt={item.image.alt}
              data-amenity-title={item.title}
              style={{
                clipPath: index === 0 ? "inset(0 0 0 0%)" : "inset(0 0 0 100%)",
                zIndex: index + 1,
              }}
            >
              <div className="amenity-wipe-media absolute inset-0 origin-center will-change-transform">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  priority={index < 2}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
