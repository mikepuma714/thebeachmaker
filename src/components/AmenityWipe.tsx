"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AMENITY_SHOWCASE } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

export function AmenityWipe({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);
  const [desktop, setDesktop] = useState(false);
  const [active, setActive] = useState(0);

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
    const medias = gsap.utils.toArray<HTMLElement>(".amenity-wipe-media", track);
    const ctx = gsap.context(() => {
      const segment = 1 / Math.max(panels.length, 1);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.max(panels.length, 1) * 100}%`,
          pin: pin,
          scrub: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const next = Math.min(panels.length - 1, Math.floor(self.progress * panels.length));
            setActive(next);
          },
        },
      });

      panels.forEach((panel, index) => {
        if (index === 0) {
          gsap.set(panel, { clipPath: "inset(0)" });
          gsap.set(medias[index], { scale: 1.04 });
          return;
        }
        gsap.set(panel, { clipPath: "inset(0 0 0 100%)" });
        gsap.set(medias[index], { scale: 1 });
        tl.to(
          panel,
          { clipPath: "inset(0)", ease: "none", duration: segment },
          index * segment,
        );
        tl.to(
          medias[index],
          { scale: 1.04, ease: "none", duration: segment },
          index * segment,
        );
      });

      const glide = panels.length * 70;
      tl.to(track, { x: () => -glide, ease: "none", duration: 1 - segment * 0.25 }, 0);
    }, root);

    return () => ctx.revert();
  }, [reduced, desktop]);

  if (reduced || !desktop) {
    return (
      <div className={className}>
        <ul className="grid gap-10 sm:grid-cols-2">
          {AMENITY_SHOWCASE.map((item) => (
            <li key={item.title}>
              <div className="relative aspect-[16/10] overflow-hidden bg-bathysmal-mid">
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

  return (
    <div ref={rootRef} className={`amenity-wipe-stage ${className}`}>
      <div ref={pinRef} className="amenity-wipe-pin relative flex min-h-[100svh] items-stretch overflow-hidden">
        <aside className="relative z-10 flex w-[min(40vw,480px)] shrink-0 flex-col justify-center border-r border-ivory/10 bg-bathysmal/92 px-6 py-16 backdrop-blur-sm md:px-10">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne">
            0{active + 1} / 0{AMENITY_SHOWCASE.length}
          </p>
          <h3 className="mt-4 font-serif text-3xl leading-tight text-ivory md:text-4xl">{current.title}</h3>
          <p className="mt-5 max-w-sm text-sm leading-7 text-ivory/78">{current.body}</p>
        </aside>

        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div
            ref={trackRef}
            className="amenity-wipe-track absolute inset-y-0 left-0 flex h-full items-stretch gap-6 pr-16 will-change-transform"
          >
            {AMENITY_SHOWCASE.map((item, index) => (
              <article
                key={item.title}
                className="amenity-wipe-panel relative h-full w-[min(70vw,620px)] shrink-0 overflow-hidden bg-bathysmal-mid"
                style={index === 0 ? { clipPath: "inset(0)" } : { clipPath: "inset(0 0 0 100%)" }}
              >
                <div className="amenity-wipe-media absolute inset-0 origin-center">
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    sizes="70vw"
                    className="object-cover"
                    priority={index < 2}
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
