"use client";

import { ParallaxFrame } from "@/components/ParallaxFrame";

type V3PhotoBreakProps = {
  src: string;
  /** Decorative only — never render captions or labels on the images. */
  objectPosition?: string;
  objectPositionMobile?: string;
  intensity?: number;
  /** Parallax media scale; keep near 1 for native-res bands. */
  mediaScale?: number;
  /**
   * `band` caps height so a ~1600w source stays crisp at 1440 (no 100vh cover upscale).
   * `full` is the default full-bleed break.
   */
  height?: "full" | "band";
  /** Cap Next/Image request width so native ~1600w sources are not upscaled. */
  sizes?: string;
  quality?: number;
  className?: string;
};

export function V3PhotoBreak({
  src,
  objectPosition = "50% 45%",
  objectPositionMobile,
  intensity = 6,
  mediaScale = 1.12,
  height = "full",
  sizes = "100vw",
  quality,
  className = "",
}: V3PhotoBreakProps) {
  const heightClass =
    height === "band"
      ? "h-[min(68vw,22rem)] md:h-[min(38vw,26rem)]"
      : "h-[70vh] md:h-screen";

  return (
    <section
      aria-hidden
      className={`relative w-full overflow-hidden ${heightClass} ${className}`}
      data-photo-break
      data-photo-break-height={height}
    >
      <ParallaxFrame
        src={src}
        alt=""
        intensity={intensity}
        mediaScale={mediaScale}
        objectPosition={objectPosition}
        objectPositionMobile={objectPositionMobile}
        sizes={sizes}
        quality={quality}
        className="absolute inset-0 h-full w-full"
      />
    </section>
  );
}
