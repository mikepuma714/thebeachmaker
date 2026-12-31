"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealLine, RevealText } from "@/components/v2/RevealText";
import { trackStickyProgress, useStickyScrollMode, usesStickyScroll } from "@/lib/sticky-scroll";

gsap.registerPlugin(ScrollTrigger);

type Shot = { src: string; alt: string };

const SHOTS: Shot[] = [
  {
    src: "/images/exterior-gulf-side-pool-deck.webp",
    alt: "Gulf-side pool deck at The Beachmaker",
  },
  {
    src: "/images/amenity-lobby.webp",
    alt: "Lobby lounge at The Beachmaker",
  },
  {
    src: "/images/suite-king-living-area.webp",
    alt: "King Residence living area",
  },
  {
    src: "/images/amenity-cozina-restaurant-dusk.webp",
    alt: "Cozina restaurant at dusk",
  },
];

const DEMAND_DRIVERS = [
  "Event venues filled with top events and weddings",
  "Millions of annual area visitors",
  "World-class shopping and dining at and around the resort",
  "Steps from award-winning Madeira Beach",
  "Two resort pools",
  "Only 161 hotel residences — designed to stay busy so residences stay booked",
] as const;

export function DetailGallery() {
  const stageRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const mode = useStickyScrollMode();

  useEffect(() => {
    const stage = stageRef.current;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!stage || !pin || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;

    if (usesStickyScroll()) {
      // Large touch screens (landscape tablets).
      let travel = 0;
      const size = () => {
        travel = Math.max(80, track.scrollHeight - pin.offsetHeight);
        stage.style.height = `${pin.offsetHeight + travel + 24}px`;
      };
      size();
      const observer = new ResizeObserver(size);
      observer.observe(pin);
      const stop = trackStickyProgress(stage, pin, (p) => {
        track.style.transform = `translate3d(0, ${-travel * p}px, 0)`;
      });
      return () => {
        stop();
        observer.disconnect();
        stage.style.height = "";
        track.style.transform = "";
      };
    }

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
  }, [mode]);

  return (
    <section
      ref={stageRef}
      className="detail-gallery-stage relative scroll-mt-[5.75rem] bg-bathysmal text-ivory lg:scroll-mt-24"
      style={{ minHeight: "100svh" }}
    >
      <div className="lg:hidden px-5 pb-16 pt-24 md:px-8">
        <RevealText as="h2" className="font-serif text-4xl leading-[1.35]">
          <RevealLine>Demand, driven</RevealLine>
          <RevealLine className="pb-2 italic leading-[1.5] text-ivory/90">by design.</RevealLine>
        </RevealText>
        <ul className="mt-6 max-w-md space-y-3 text-base leading-7 text-ivory/85">
          {DEMAND_DRIVERS.map((item) => (
            <li key={item} className="border-t border-white/15 pt-3 first:border-t-0 first:pt-0">
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-4">
          {SHOTS.map((shot) => (
            <figure key={shot.src} className="relative aspect-[16/10] w-full overflow-x-clip">
              <Image src={shot.src} alt={shot.alt} fill sizes="100vw" className="object-cover" />
            </figure>
          ))}
        </div>
      </div>

      <div ref={pinRef} className="detail-gallery-pin relative hidden h-[100svh] overflow-x-clip overflow-y-hidden lg:block">
        {/* Copy sits in a solid panel beside imagery — never overlaid on photos */}
        <div className="absolute left-0 top-0 z-20 flex h-full w-[min(38vw,420px)] items-center bg-bathysmal/95 px-10">
          <div className="max-w-md">
            <RevealText as="h2" className="font-serif text-5xl leading-[1.35]">
              <RevealLine>Demand, driven</RevealLine>
              <RevealLine className="pb-2 italic leading-[1.5] text-ivory/90">by design.</RevealLine>
            </RevealText>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-ivory/85">
              {DEMAND_DRIVERS.map((item) => (
                <li key={item} className="border-t border-white/15 pt-3 first:border-t-0 first:pt-0">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          ref={trackRef}
          className="absolute inset-y-0 right-0 left-[min(38vw,420px)] will-change-transform"
        >
          {SHOTS.map((shot) => (
            <figure
              key={shot.src}
              className="relative h-[70svh] w-full overflow-hidden md:h-[75svh]"
            >
              <Image src={shot.src} alt={shot.alt} fill sizes="62vw" className="object-cover" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
