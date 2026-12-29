"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealLine, RevealText } from "@/components/v2/RevealText";

gsap.registerPlugin(ScrollTrigger);

type FeaturedExpandProps = {
  src: string;
  alt: string;
  left: string;
  right: string;
  caption?: string;
};

/** La Vida Featured Projects: words part as a mid thumbnail expands to fullscreen. */
export function FeaturedExpand({ src, alt, left, right, caption }: FeaturedExpandProps) {
  const stageRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const pin = pinRef.current;
    const media = mediaRef.current;
    const leftEl = leftRef.current;
    const rightEl = rightRef.current;
    if (!stage || !pin || !media || !leftEl || !rightEl) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!desktop.matches || !motionOk) return;

    const ctx = gsap.context(() => {
      gsap.set(media, {
        width: 160,
        height: 110,
        borderRadius: 0,
      });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=120%",
          pin: pin,
          scrub: 0.4,
          anticipatePin: 1,
        },
      });
      tl.to(
        media,
        {
          width: () => window.innerWidth,
          height: () => window.innerHeight,
          ease: "none",
          duration: 1,
        },
        0,
      )
        .to(leftEl, { xPercent: -55, ease: "none", duration: 1 }, 0)
        .to(rightEl, { xPercent: 55, ease: "none", duration: 1 }, 0);
    }, stage);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={stageRef}
      id="renderings"
      className="featured-expand-stage relative scroll-mt-24 bg-bathysmal text-ivory"
    >
      {/* Mobile / reduced: gentle full-width growth in flow */}
      <div className="lg:hidden px-5 py-16 md:px-8">
        <RevealText as="h2" className="font-serif text-4xl leading-tight">
          <RevealLine>{left}</RevealLine>
          <RevealLine className="italic text-ivory/90">{right}</RevealLine>
        </RevealText>
        {caption ? (
          <p className="mt-4 max-w-xl text-base leading-7 text-ivory/85">{caption}</p>
        ) : null}
        <div className="relative mt-8 aspect-[16/10] overflow-hidden">
          <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" />
        </div>
      </div>

      {/* Desktop pinned expand */}
      <div
        ref={pinRef}
        className="relative hidden min-h-[100svh] items-center justify-center overflow-hidden lg:flex"
      >
        <div className="relative z-20 flex items-center gap-6 px-8">
          <span
            ref={leftRef}
            className="font-serif text-6xl tracking-tight text-ivory xl:text-7xl"
          >
            {left}
          </span>
          <div
            ref={mediaRef}
            className="relative z-10 shrink-0 overflow-hidden bg-bathysmal-mid"
            style={{ width: 160, height: 110 }}
          >
            <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" priority />
          </div>
          <span
            ref={rightRef}
            className="font-serif text-6xl italic tracking-tight text-ivory xl:text-7xl"
          >
            {right}
          </span>
        </div>
        {caption ? (
          <p className="absolute bottom-16 left-12 z-20 max-w-md text-sm leading-7 text-ivory/80">
            {caption}
          </p>
        ) : null}
      </div>
    </section>
  );
}
