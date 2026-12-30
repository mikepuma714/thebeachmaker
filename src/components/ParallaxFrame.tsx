"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ParallaxFrame({
  src,
  alt,
  className = "",
  priority = false,
  sizes = "100vw",
  intensity = 8,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  intensity?: number;
  children?: React.ReactNode;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    // Skip counter-scroll parallax on touch — yPercent scrub fights iOS compositor.
    const touchLike = window.matchMedia("(hover: none) and (pointer: coarse)");
    if (touchLike.matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        media,
        { yPercent: -intensity, scale: 1.12 },
        {
          yPercent: intensity,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, frame);

    return () => ctx.revert();
  }, [intensity]);

  return (
    <div ref={frameRef} className={`parallax-frame relative ${className}`}>
      <div ref={mediaRef} className="parallax-media absolute inset-0">
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      </div>
      {children}
    </div>
  );
}