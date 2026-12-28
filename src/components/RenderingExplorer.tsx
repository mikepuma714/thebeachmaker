"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Lightbox, type LightboxImage } from "@/components/Lightbox";
import { CURATED_RENDERINGS } from "@/lib/site";

export function RenderingExplorer() {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const total = CURATED_RENDERINGS.length;
  const current = CURATED_RENDERINGS[index] ?? CURATED_RENDERINGS[0];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setIndex((value) => (value + 1) % total);
      if (event.key === "ArrowLeft") setIndex((value) => (value - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  function go(delta: number) {
    setIndex((value) => (value + delta + total) % total);
  }

  return (
    <div>
      <div className="relative overflow-hidden bg-bathysmal">
        <button
          type="button"
          className="relative block w-full aspect-[4/3] md:aspect-auto md:h-[min(74vh,760px)]"
          onClick={() => setLightbox({ ...current, variant: "photo" })}
          aria-label="Open rendering full screen"
        >
          <Image
            src={current.src}
            alt={current.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </button>

        <button
          type="button"
          onClick={() => go(-1)}
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 border border-ivory/40 bg-bathysmal/55 px-3 py-4 text-ivory backdrop-blur md:left-5"
          aria-label="Previous rendering"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 border border-ivory/40 bg-bathysmal/55 px-3 py-4 text-ivory backdrop-blur md:right-5"
          aria-label="Next rendering"
        >
          ›
        </button>

        <p className="absolute bottom-4 right-4 z-10 text-[11px] uppercase tracking-[0.18em] text-ivory/90 md:bottom-6 md:right-6">
          {index + 1} / {total}
        </p>
      </div>

      <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
        {CURATED_RENDERINGS.map((image, imageIndex) => {
          const active = imageIndex === index;
          return (
            <button
              key={image.src}
              type="button"
              onClick={() => setIndex(imageIndex)}
              className={`relative h-24 w-24 shrink-0 overflow-hidden md:h-36 md:w-36 ${
                active ? "ring-2 ring-offset-2 ring-offset-linen" : "opacity-70"
              }`}
              style={active ? { boxShadow: "0 0 0 2px #94795D" } : undefined}
              aria-label={`Show rendering ${imageIndex + 1}`}
              aria-current={active}
            >
              <Image src={image.src} alt={image.alt} fill sizes="144px" className="object-cover" />
            </button>
          );
        })}
      </div>

      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
