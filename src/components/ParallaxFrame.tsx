"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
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
  /** Keep near 1 for native-res photo bands so cover does not upscale past the source. */
  mediaScale = 1.12,
  objectPosition = "50% 50%",
  objectPositionMobile,
  quality,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  intensity?: number;
  mediaScale?: number;
  objectPosition?: string;
  /** Used below the `md` breakpoint when a wide frame would otherwise crop the subject. */
  objectPositionMobile?: string;
  quality?: number;
  children?: ReactNode;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        media,
        { yPercent: -intensity, scale: mediaScale },
        {
          yPercent: intensity,
          scale: mediaScale,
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
  }, [intensity, mediaScale]);

  return (
    <div ref={frameRef} className={`parallax-frame relative overflow-hidden ${className}`}>
      <div ref={mediaRef} className="parallax-media absolute inset-0">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          quality={quality}
          className={objectPositionMobile ? "object-cover parallax-image-mobile" : "object-cover"}
          style={{
            objectPosition,
            backgroundRepeat: "no-repeat",
            ...(objectPositionMobile
              ? ({ "--parallax-object-mobile": objectPositionMobile } as CSSProperties)
              : {}),
          }}
        />
      </div>
      {children}
    </div>
  );
}