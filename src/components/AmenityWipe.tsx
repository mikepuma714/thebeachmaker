"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AMENITY_SHOWCASE } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

export function AmenityWipe({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      setReduced(motion.matches);
      setDesktop(wide.matches);
    };
    sync();
    motion.addEventListener("change", sync);
    wide.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      wide.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (reduced || !desktop) return;
    const root = rootRef.current;
    const track = trackRef.current;
    const pin = pinRef.current;
    if (!root || !track || !pin) return;

    const panels = gsap.utils.toArray<HTMLElement>(".amenity-wipe-panel", track);
    if (!panels.length) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * (panels.length + 0.5)}`,
          pin: pin,
          scrub: true,
          anticipatePin: 1,
        },
      });

      const segment = 1 / panels.length;
      panels.forEach((panel, index) => {
        const image = panel.querySelector<HTMLElement>(".amenity-wipe-media");
        const position = index === 0 ? 0 : index * segment;

        if (index > 0) {
          tl.fromTo(
            panel,
            { clipPath: "inset(0 0 0 100%)" },
            { clipPath: "inset(0)", ease: "none", duration: segment },
            position,
          );
        }

        if (image) {
          tl.fromTo(
            image,
            { scale: 1 },
            { scale: 1.04, ease: "none", duration: segment * 1.1 },
            position,
          );
        }
      });

      const glide = panels.length * 78;
      tl.to(
        track,
        { x: () => -glide, ease: "none", duration: 1 - segment * 0.3 },
        0,
      );
    }, root);

    return () => ctx.revert();
  }, [reduced, desktop]);

  if (reduced || !desktop) {
    return (
      <section className={`amenity-wipe-static bg-bathysmal text-ivory ${className}`}>
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne">Amenities</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">
            Resort life,
            <span className="mt-1 block italic text-goldsands">curated</span>
          </h2>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2">
            {AMENITY_SHOWCASE.map((item) => (
              <li key={item.title} className="amenity-wipe-card border border-ivory/10 bg-bathysmal-mid/40">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    sizes="(min-width: 640px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-2xl text-ivory">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-ivory/75">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section ref={rootRef} className={`amenity-wipe-stage bg-bathysmal text-ivory ${className}`}>
      <div ref={pinRef} className="amenity-wipe-pin relative flex min-h-[100svh] items-stretch overflow-hidden">
        <aside className="relative z-10 flex w-[min(42vw,520px)] shrink-0 flex-col justify-center border-r border-ivory/10 bg-bathysmal/90 px-6 py-16 backdrop-blur-sm md:px-10">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne">Amenities</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">
            Resort life,
            <span className="mt-1 block italic text-goldsands">in motion</span>
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-6 text-ivory/75">
            Dining, pools, lounges, and celebration venues — told beside the imagery, never on top of
            it.
          </p>
        </aside>

        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div
            ref={trackRef}
            className="amenity-wipe-track absolute inset-y-0 left-0 flex h-full items-stretch gap-6 pr-16 will-change-transform"
          >
            {AMENITY_SHOWCASE.map((item, index) => (
              <article
                key={item.title}
                className="amenity-wipe-panel relative flex h-full w-[min(72vw,640px)] shrink-0 flex-col justify-end overflow-hidden rounded-sm bg-bathysmal-mid"
                style={index === 0 ? { clipPath: "inset(0)" } : { clipPath: "inset(0 0 0 100%)" }}
              >
                <div className="amenity-wipe-media absolute inset-0 origin-center">
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    sizes="72vw"
                    className="object-cover"
                    priority={index < 2}
                  />
                  <div className="scrim-editorial-side pointer-events-none absolute inset-0 opacity-80" />
                </div>
                <div className="relative z-10 border-t border-champagne/20 bg-gradient-to-t from-bathysmal via-bathysmal/85 to-transparent p-6 md:p-8">
                  <h3 className="font-serif text-2xl text-ivory md:text-3xl">{item.title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-6 text-ivory/80">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}