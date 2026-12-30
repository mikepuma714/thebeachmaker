"use client";

import { ParallaxFrame } from "@/components/ParallaxFrame";

type V3PhotoBreakProps = {
  src: string;
  /** Decorative only — never render captions or labels on the image. */
  objectPosition?: string;
  objectPositionMobile?: string;
  intensity?: number;
  className?: string;
};

export function V3PhotoBreak({
  src,
  objectPosition = "50% 45%",
  objectPositionMobile,
  intensity = 6,
  className = "",
}: V3PhotoBreakProps) {
  return (
    <section
      aria-hidden
      className={`relative h-[70vh] w-full md:h-screen ${className}`}
      data-photo-break
    >
      <ParallaxFrame
        src={src}
        alt=""
        intensity={intensity}
        objectPosition={objectPosition}
        objectPositionMobile={objectPositionMobile}
        sizes="100vw"
        className="absolute inset-0 h-full w-full"
      />
    </section>
  );
}
