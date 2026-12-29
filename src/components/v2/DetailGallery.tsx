"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealLine, RevealText } from "@/components/v2/RevealText";

gsap.registerPlugin(ScrollTrigger);

type Shot = { src: string; alt: string; label: string };

const SHOTS: Shot[] = [
  {
    src: "/images/exterior-gulf-side-pool-deck.webp",
    alt: "Gulf-side pool deck at The Beachmaker",
    label: "Pool deck",
  },
  {
    src: "/images/amenity-lobby.webp",
    alt: "Lobby lounge at The Beachmaker",
    label: "Lobby",
  },
  {
    src: "/images/suite-king-living-area.webp",
    alt: "King Residence living area",
    label: "Suite living",
  },
  {
    src: "/images/amenity-cozina-restaurant-dusk.webp",
    alt: "Cozina restaurant at dusk",
    label: "Cozina",
  },
  {
    src: "/images/suite-king-bedroom.webp",
    alt: "King Residence bedroom",
    label: "Bedroom",
  },
  {
    src: "/images/amenity-entry-lounge.webp",
    alt: "Entry lounge",
    label: "Arrival",
  },
];

/** Blurred full-bleed background with a traveling column of detail images. */
export function DetailGallery() {
  const stageRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const pin = pinRef.current;
    const column = columnRef.current;
    if (!stage || !pin || !column) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;

    const travel = () => Math.max(0, column.scrollHeight - window.innerHeight * 0.7);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        column,
        { y: 80 },
        {
          y: () => -travel(),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "+=140%",
            pin: pin,
            scrub: 0.45,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        },
      );
    }, stage);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={stageRef} className="detail-gallery-stage relative bg-bathysmal text-ivory">
      <div ref={pinRef} className="relative min-h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/exterior-gulf-side-sunset-hero.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-50 blur-2xl scale-110"
            aria-hidden
          />
          <div className="absolute inset-0 bg-bathysmal/55" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 py-20 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <RevealText as="h2" className="font-serif text-4xl leading-tight md:text-5xl">
              <RevealLine>Details that</RevealLine>
              <RevealLine className="italic text-ivory/90">hold the light</RevealLine>
            </RevealText>
            <p className="mt-5 max-w-md text-base leading-7 text-ivory/85">
              Pool decks, lobbies, and Residences — the textures of Autograph Collection living in Madeira Beach.
            </p>
          </div>

          {/* Desktop traveling column */}
          <div className="relative hidden lg:block">
            <div ref={columnRef} className="flex flex-col gap-6 will-change-transform">
              {SHOTS.map((shot) => (
                <figure key={shot.src} className="relative aspect-[4/3] w-full max-w-xl overflow-hidden">
                  <Image src={shot.src} alt={shot.alt} fill sizes="40vw" className="object-cover" />
                  <figcaption className="absolute bottom-3 left-3 text-[11px] uppercase tracking-[0.18em] text-ivory">
                    {shot.label}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Mobile swipe gallery */}
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 lg:hidden">
            {SHOTS.map((shot) => (
              <figure
                key={shot.src}
                className="relative aspect-[4/3] w-[82%] shrink-0 snap-center overflow-hidden"
              >
                <Image src={shot.src} alt={shot.alt} fill sizes="82vw" className="object-cover" />
                <figcaption className="absolute bottom-3 left-3 text-[11px] uppercase tracking-[0.18em] text-ivory">
                  {shot.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
