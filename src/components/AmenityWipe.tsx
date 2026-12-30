"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AMENITY_SHOWCASE } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const SLIDE_COUNT = AMENITY_SHOWCASE.length;

function activeFromProgress(progress: number) {
  if (SLIDE_COUNT <= 1) return 0;
  return Math.min(SLIDE_COUNT - 1, Math.round(progress * (SLIDE_COUNT - 1)));
}

export function AmenityWipe({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);
  const [active, setActive] = useState(0);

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

    const desktop = window.matchMedia("(min-width: 768px)").matches;
    // Mobile: slightly tighter track so swipes feel fluid
    const perSlide = desktop ? 32 : 26;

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

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.max(SLIDE_COUNT, 1) * perSlide}%`,
          pin: pin,
          pinType: desktop ? "fixed" : "transform",
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActive(activeFromProgress(self.progress));
          },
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
    }, root);

    return () => ctx.revert();
  }, [reduced]);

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

  const current = AMENITY_SHOWCASE[active] ?? AMENITY_SHOWCASE[0];
  const label = `${String(active + 1).padStart(2, "0")} / ${String(SLIDE_COUNT).padStart(2, "0")}`;

  return (
    <div
      ref={rootRef}
      className={`amenity-wipe-stage ${className}`}
      data-amenity-mode="wipe"
      data-amenity-active={active}
      data-amenity-active-src={current.image.src}
      data-amenity-active-title={current.title}
    >
      <div
        ref={pinRef}
        className="amenity-wipe-pin relative flex min-h-[100svh] flex-col items-stretch overflow-x-clip overflow-y-hidden md:flex-row"
      >
        {/* Mobile: text overlay on image. Desktop: side panel. */}
        <aside className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-bathysmal via-bathysmal/90 to-transparent px-5 pb-10 pt-24 md:pointer-events-auto md:relative md:inset-auto md:flex md:w-[min(40vw,480px)] md:shrink-0 md:flex-col md:justify-center md:border-r md:border-ivory/10 md:bg-bathysmal/92 md:px-10 md:py-16 md:pt-16 md:backdrop-blur-sm">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne" data-amenity-label>
            {label}
          </p>
          <h3
            className="mt-3 font-serif text-2xl leading-tight text-ivory md:mt-4 md:text-3xl lg:text-4xl"
            data-amenity-title
          >
            {current.title}
          </h3>
          <p className="mt-3 max-w-sm text-sm leading-6 text-ivory/78 md:mt-5 md:leading-7">
            {current.body}
          </p>
        </aside>

        <div className="relative min-h-[100svh] min-w-0 flex-1 overflow-x-clip bg-bathysmal-mid md:min-h-0" data-amenity-frame>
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
