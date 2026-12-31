"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { trackStickyProgress, useStickyScrollMode, usesStickyScroll } from "@/lib/sticky-scroll";

gsap.registerPlugin(ScrollTrigger);

export type FeaturedShot = { src: string; alt: string };

const DEFAULT_SHOTS: FeaturedShot[] = [
  {
    src: "/images/exterior-pool-terrace-aerial.webp",
    alt: "Aerial pool terrace at The Beachmaker",
  },
  {
    src: "/images/exterior-front-arrival.webp",
    alt: "Street-front arrival at The Beachmaker",
  },
  {
    src: "/images/exterior-gulf-side-pool-deck.webp",
    alt: "Gulf-side pool deck",
  },
  {
    src: "/images/exterior-gulf-side-sunset-hero.webp",
    alt: "Golden-hour Gulf-side sunset rendering",
  },
  {
    src: "/images/amenity-lobby.webp",
    alt: "Lobby lounge",
  },
  {
    src: "/images/suite-king-living-area.webp",
    alt: "King Residence living area",
  },
  {
    src: "/images/exterior-porte-cochere.webp",
    alt: "Porte-cochère arrival",
  },
];

type FeaturedExpandProps = {
  shots?: FeaturedShot[];
  left?: string;
  right?: string;
};

export function FeaturedExpand({
  shots = DEFAULT_SHOTS,
  left = "Oh, and it's",
  right = "pretty.",
}: FeaturedExpandProps) {
  const stageRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);
  const [reduced, setReduced] = useState(false);
  const mode = useStickyScrollMode();

  const centerIndex = Math.floor(shots.length / 2);
  const centerShot = shots[centerIndex] ?? shots[0];

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const stage = stageRef.current;
    const pin = pinRef.current;
    const column = columnRef.current;
    const expand = expandRef.current;
    const leftEl = leftRef.current;
    const rightEl = rightRef.current;
    if (!stage || !pin || !column || !expand || !leftEl || !rightEl) return;

    if (usesStickyScroll()) {
      const area = expand.parentElement;
      if (!area) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-featured-card]", column);
      const neighbors = cards.filter((_, i) => i !== centerIndex);
      const cardW = 168;
      const cardH = 112;
      const gap = 12;
      const stride = cardH + gap;
      // The column scrolls up until its centre slot lines up with the expanding frame.
      const endY = -(centerIndex * stride) - cardH / 2;
      const media = expand.querySelector("img");

      let stop = () => {};
      const ctx = gsap.context(() => {
        gsap.set(cards, { width: cardW, height: cardH });
        gsap.set(neighbors, { opacity: 0.6 });
        gsap.set(cards[centerIndex], { opacity: 0 });
        gsap.set(column, { gap });

        // Reveal with clip-path so the expansion never triggers layout.
        const cardClip = () => {
          const x = Math.max(0, (area.clientWidth - cardW) / 2);
          const y = Math.max(0, (area.clientHeight - cardH) / 2);
          return `inset(${y}px ${x}px ${y}px ${x}px)`;
        };
        const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
        tl.fromTo(column, { y: endY + stride * 2 }, { y: endY, duration: 0.4 }, 0);
        tl.fromTo(expand, { y: stride * 2 }, { y: 0, duration: 0.4 }, 0);
        tl.fromTo(
          expand,
          { clipPath: cardClip },
          { clipPath: "inset(0px 0px 0px 0px)", ease: "power1.inOut", duration: 0.55 },
          0.4,
        );
        if (media) {
          const cardScale = () =>
            Math.min(1, Math.max(cardW / area.clientWidth, cardH / area.clientHeight) * 1.1);
          tl.fromTo(media, { scale: cardScale }, { scale: 1, ease: "power1.inOut", duration: 0.55 }, 0.4);
        }
        tl.fromTo(neighbors, { opacity: 0.6 }, { opacity: 0, duration: 0.3 }, 0.45);
        tl.to({}, { duration: 0.05 }, 0.95);

        let size = `${area.clientWidth}x${area.clientHeight}`;
        const observer = new ResizeObserver(() => {
          const next = `${area.clientWidth}x${area.clientHeight}`;
          if (next === size) return;
          size = next;
          const at = tl.progress();
          // Re-read the measured values, then redraw at the current position.
          tl.invalidate().progress(at === 0 ? 1 : 0, true).progress(at, true);
        });
        observer.observe(area);
        const untrack = trackStickyProgress(stage, pin, (p) => tl.progress(p));
        stop = () => {
          observer.disconnect();
          untrack();
        };
      }, stage);

      return () => {
        stop();
        ctx.revert();
      };
    }

    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const cardW = desktop ? 200 : 148;
    const cardH = desktop ? 140 : 100;
    const gap = desktop ? 18 : 12;

    const cards = gsap.utils.toArray<HTMLElement>("[data-featured-card]", column);
    cards.forEach((card) => {
      gsap.set(card, { width: cardW, height: cardH });
    });
    const neighbors = cards.filter((_, i) => i !== centerIndex);
    const stride = cardH + gap;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      gsap.set(neighbors, { opacity: 0.52, scale: 0.96 });
      gsap.set(cards[centerIndex], { opacity: 0 });
      gsap.set(expand, {
        width: cardW,
        height: cardH,
        top: "50%",
        left: "50%",
        xPercent: -50,
        yPercent: -50,
        borderRadius: 0,
      });

      const initialY = -(centerIndex * stride) + window.innerHeight / 2 - cardH / 2;
      gsap.set(column, { y: initialY, gap });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: desktop ? "+=130%" : "+=95%",
          pin: pin,
          pinType: "fixed",
          scrub: desktop ? 0.4 : 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(column, { y: initialY - stride * 1.85, ease: "none", duration: 0.48 }, 0);
      // Mobile: keep the heading visible longer so it never feels hidden mid-scroll
      tl.to(
        [leftEl, rightEl],
        { autoAlpha: 0, ease: "power1.out", duration: desktop ? 0.18 : 0.22 },
        desktop ? 0.32 : 0.52,
      );
      tl.to(
        expand,
        {
          width: () => window.innerWidth,
          height: () => window.innerHeight,
          ease: "power1.inOut",
          duration: 0.55,
        },
        desktop ? 0.38 : 0.48,
      );
      tl.to(neighbors, { opacity: 0, scale: 0.9, ease: "none", duration: 0.32 }, desktop ? 0.42 : 0.5);
      tl.to(column, { autoAlpha: 0, ease: "none", duration: 0.22 }, desktop ? 0.68 : 0.72);
    }, stage);

    return () => ctx.revert();
  }, [centerIndex, shots.length, reduced, mode]);

  if (reduced) {
    return (
      <section
        id="renderings"
        className="relative scroll-mt-[5.75rem] bg-bathysmal px-5 py-16 text-ivory md:scroll-mt-24 md:px-8"
      >
        <h2 className="font-serif text-4xl leading-tight">
          {left}{" "}
          <span className="italic text-ivory/90">{right}</span>
        </h2>
        <div className="mt-8 flex flex-col gap-4">
          {shots.slice(0, 4).map((shot) => (
            <div key={shot.src} className="relative aspect-[16/10] overflow-x-clip">
              <Image
                src={shot.src}
                alt={shot.alt}
                fill
                sizes="100vw"
                className="object-cover object-[center_42%]"
              />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={stageRef}
      id="renderings"
      className="featured-expand-stage relative scroll-mt-[5.75rem] bg-bathysmal text-ivory md:scroll-mt-24"
      data-featured-cinematic
    >
      <div
        ref={pinRef}
        className="featured-expand-pin relative flex min-h-[100svh] flex-col overflow-x-clip overflow-y-hidden lg:items-center lg:justify-center"
      >
        {/* Mobile: solid heading band ABOVE the renderings — never overlaid on photos */}
        <div
          className="relative z-30 shrink-0 bg-bathysmal px-5 pb-4 pt-[max(5.25rem,env(safe-area-inset-top)+4rem)] text-center lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-1/2 lg:flex lg:w-full lg:-translate-y-1/2 lg:flex-row lg:items-center lg:justify-center lg:gap-[240px] lg:bg-transparent lg:px-8 lg:pb-0 lg:pt-0 xl:gap-[280px]"
          data-featured-titles
        >
          <span
            ref={leftRef}
            className="block font-serif text-[2rem] leading-tight tracking-tight text-ivory sm:text-5xl lg:inline lg:shrink-0 lg:text-6xl xl:text-7xl"
          >
            {left}
          </span>
          <span
            ref={rightRef}
            className="mt-1 block font-serif text-[2rem] leading-tight italic tracking-tight text-ivory sm:text-5xl lg:mt-0 lg:inline lg:shrink-0 lg:text-6xl xl:text-7xl"
          >
            {right}
          </span>
        </div>

        <div className="featured-expand-area relative min-h-0 flex-1 lg:absolute lg:inset-0 lg:flex-none">
          <div className="featured-expand-track pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-x-clip">
            <div
              ref={columnRef}
              className="flex flex-col items-center will-change-transform"
              style={{ gap: 18 }}
              data-featured-column
            >
              {shots.map((shot, index) => (
                <div
                  key={shot.src}
                  data-featured-card
                  data-featured-center={index === centerIndex ? "true" : "false"}
                  className="relative shrink-0 overflow-x-clip bg-bathysmal-mid"
                  style={{ width: 200, height: 140 }}
                >
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    sizes="200px"
                    className="object-cover object-[center_42%]"
                    priority={Math.abs(index - centerIndex) <= 1}
                  />
                </div>
              ))}
            </div>
          </div>

          <div
            ref={expandRef}
            className="featured-expand-focus pointer-events-none absolute z-20 overflow-x-clip bg-bathysmal-mid will-change-transform"
            style={{ width: 200, height: 140 }}
            data-featured-expand
          >
            <Image
              src={centerShot.src}
              alt={centerShot.alt}
              fill
              sizes="100vw"
              className="object-cover object-[center_40%] scale-[1.08]"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
