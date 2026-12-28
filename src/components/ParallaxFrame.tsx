"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export function ParallaxFrame({
  src,
  alt,
  className = "",
  priority = false,
  sizes = "100vw",
  intensity = 12,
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

    let raf = 0;
    let active = true;

    function update() {
      if (!active || !frame || !media) return;
      const rect = frame.getBoundingClientRect();
      const view = window.innerHeight || 1;
      const progress = (view - rect.top) / (view + rect.height);
      const clamped = Math.min(1, Math.max(0, progress));
      const shift = (clamped - 0.5) * intensity * 2;
      media.style.transform = `translate3d(0, ${shift.toFixed(2)}%, 0) scale(1.14)`;
    }

    function onScroll() {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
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
