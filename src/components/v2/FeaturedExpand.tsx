"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealLine, RevealText } from "@/components/v2/RevealText";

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
  caption?: string;
};

const CARD_W = 200;
const CARD_H = 140;
const GAP = 18;

/**
 * La Vida Featured Projects machine:
 * vertical column of 5–7 renderings scrolls between two words; neighbors stay
 * dimmed; the center rendering expands to fullscreen while the words part.
 */
export function FeaturedExpand({
  shots = DEFAULT_SHOTS,
  left = "Explore",
  right = "the coast",
  caption = "Full-bleed renderings of The Beachmaker — exteriors, pool decks, and Residences.",
}: FeaturedExpandProps) {
  const stageRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);

  const centerIndex = Math.floor(shots.length / 2);
  const centerShot = shots[centerIndex] ?? shots[0];

  useEffect(() => {
    const stage = stageRef.current;
    const pin = pinRef.current;
    const column = columnRef.current;
    const expand = expandRef.current;
    const leftEl = leftRef.current;
    const rightEl = rightRef.current;
    if (!stage || !pin || !column || !expand || !leftEl || !rightEl) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!desktop.matches || !motionOk) return;

    const cards = gsap.utils.toArray<HTMLElement>("[data-featured-card]", column);
    const neighbors = cards.filter((_, i) => i !== centerIndex);
    const stride = CARD_H + GAP;

    const ctx = gsap.context(() => {
      gsap.set(neighbors, { opacity: 0.52, scale: 0.96 });
      gsap.set(cards[centerIndex], { opacity: 0 }); // expand layer shows center
      gsap.set(expand, {
        width: CARD_W,
        height: CARD_H,
        top: "50%",
        left: "50%",
        xPercent: -50,
        yPercent: -50,
        borderRadius: 0,
      });

      const initialY = -(centerIndex * stride) + window.innerHeight / 2 - CARD_H / 2;
      gsap.set(column, { y: initialY });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=130%",
          pin: pin,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Column drifts so surrounding project images pass the center
      tl.to(
        column,
        {
          y: initialY - stride * 1.85,
          ease: "none",
          duration: 0.48,
        },
        0,
      );

      // Center expands through the stack to fullscreen; words push apart
      tl.to(
        expand,
        {
          width: () => window.innerWidth,
          height: () => window.innerHeight,
          ease: "power1.inOut",
          duration: 0.55,
        },
        0.38,
      );
      tl.to(leftEl, { x: () => -window.innerWidth * 0.28, autoAlpha: 0.15, ease: "none", duration: 0.55 }, 0.38);
      tl.to(rightEl, { x: () => window.innerWidth * 0.28, autoAlpha: 0.15, ease: "none", duration: 0.55 }, 0.38);
      tl.to(neighbors, { opacity: 0, scale: 0.9, ease: "none", duration: 0.32 }, 0.42);
      tl.to(column, { autoAlpha: 0, ease: "none", duration: 0.22 }, 0.68);
    }, stage);

    return () => ctx.revert();
  }, [centerIndex, shots.length]);

  return (
    <section
      ref={stageRef}
      id="renderings"
      className="featured-expand-stage relative scroll-mt-24 bg-bathysmal text-ivory"
    >
      <div className="lg:hidden px-5 py-16 md:px-8">
        <RevealText as="h2" className="font-serif text-4xl leading-tight">
          <RevealLine>{left}</RevealLine>
          <RevealLine className="italic text-ivory/90">{right}</RevealLine>
        </RevealText>
        {caption ? (
          <p className="mt-4 max-w-xl text-base leading-7 text-ivory/85">{caption}</p>
        ) : null}
        <div className="mt-8 flex flex-col gap-4">
          {shots.slice(0, 4).map((shot) => (
            <div key={shot.src} className="relative aspect-[16/10] overflow-hidden">
              <Image src={shot.src} alt={shot.alt} fill sizes="100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>

      <div
        ref={pinRef}
        className="relative hidden min-h-[100svh] items-center justify-center overflow-hidden lg:flex"
      >
        {/* Scrolling column of project images */}
        <div className="pointer-events-none absolute inset-0 z-10 flex justify-center overflow-hidden">
          <div
            ref={columnRef}
            className="flex flex-col items-center will-change-transform"
            style={{ gap: GAP }}
            data-featured-column
          >
            {shots.map((shot, index) => (
              <div
                key={shot.src}
                data-featured-card
                data-featured-center={index === centerIndex ? "true" : "false"}
                className="relative shrink-0 overflow-hidden bg-bathysmal-mid"
                style={{ width: CARD_W, height: CARD_H }}
              >
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  fill
                  sizes="200px"
                  className="object-cover"
                  priority={Math.abs(index - centerIndex) <= 1}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Expanding center image (promoted out of the column) */}
        <div
          ref={expandRef}
          className="pointer-events-none absolute z-20 overflow-hidden bg-bathysmal-mid will-change-transform"
          style={{ width: CARD_W, height: CARD_H }}
          data-featured-expand
        >
          <Image
            src={centerShot.src}
            alt={centerShot.alt}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        </div>

        <div className="pointer-events-none relative z-30 flex w-full items-center justify-center gap-[240px] px-8 xl:gap-[280px]">
          <span
            ref={leftRef}
            className="shrink-0 font-serif text-6xl tracking-tight text-ivory xl:text-7xl"
          >
            {left}
          </span>
          <span
            ref={rightRef}
            className="shrink-0 font-serif text-6xl italic tracking-tight text-ivory xl:text-7xl"
          >
            {right}
          </span>
        </div>

        {caption ? (
          <p className="absolute bottom-14 left-12 z-30 max-w-md text-sm leading-7 text-ivory/80">
            {caption}
          </p>
        ) : null}
      </div>
    </section>
  );
}
