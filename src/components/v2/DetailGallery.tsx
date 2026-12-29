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

/**
 * Fixed 100vh pin — full-bleed stacked frames scrub through. No empty dark column.
 */
export function DetailGallery() {
  const stageRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!stage || !pin || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;

    const ctx = gsap.context(() => {
      const travel = () => Math.max(80, track.scrollHeight - window.innerHeight);

      gsap.fromTo(
        track,
        { y: 0 },
        {
          y: () => -travel(),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${travel() + 24}`,
            pin: pin,
            scrub: 0.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        },
      );
    }, stage);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={stageRef}
      className="detail-gallery-stage relative bg-bathysmal text-ivory"
      style={{ minHeight: "100svh" }}
    >
      {/* Mobile */}
      <div className="lg:hidden px-5 py-16 md:px-8">
        <RevealText as="h2" className="font-serif text-4xl leading-tight">
          <RevealLine>Details that</RevealLine>
          <RevealLine className="italic text-ivory/90">hold the light</RevealLine>
        </RevealText>
        <p className="mt-5 max-w-md text-base leading-7 text-ivory/85">
          Pool decks, lobbies, and Residences — the textures of Autograph Collection living in Madeira
          Beach.
        </p>
        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {SHOTS.map((shot) => (
            <figure
              key={shot.src}
              className="relative aspect-[16/10] w-[85%] shrink-0 snap-center overflow-hidden"
            >
              <Image src={shot.src} alt={shot.alt} fill sizes="85vw" className="object-cover" />
              <figcaption className="absolute bottom-3 left-3 text-[11px] uppercase tracking-[0.18em] text-ivory">
                {shot.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Desktop: full-bleed frames, always filled */}
      <div ref={pinRef} className="relative hidden h-[100svh] h-[100dvh] overflow-hidden lg:block">
        <div className="absolute left-10 top-28 z-20 max-w-md">
          <RevealText as="h2" className="font-serif text-5xl leading-tight drop-shadow-lg">
            <RevealLine>Details that</RevealLine>
            <RevealLine className="italic text-ivory/90">hold the light</RevealLine>
          </RevealText>
          <p className="mt-5 text-base leading-7 text-ivory/90 drop-shadow">
            Pool decks, lobbies, and Residences — textures of Autograph Collection living.
          </p>
        </div>

        <div ref={trackRef} className="absolute inset-0 will-change-transform">
          {SHOTS.slice(0, 4).map((shot) => (
            <figure
              key={shot.src}
              className="relative h-[70svh] w-full overflow-hidden md:h-[75svh]"
            >
              <Image src={shot.src} alt={shot.alt} fill sizes="100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-bathysmal/50 via-transparent to-bathysmal/30" />
              <figcaption className="absolute bottom-8 right-12 text-[11px] uppercase tracking-[0.2em] text-ivory">
                {shot.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
