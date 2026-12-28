"use client";

import Image from "next/image";
import { useEffect } from "react";

export type LightboxImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  variant?: "photo" | "floorplan";
};

export function Lightbox({
  image,
  onClose,
}: {
  image: LightboxImage | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!image) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [image, onClose]);

  if (!image) return null;

  const floorplan = image.variant === "floorplan";

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-bathysmal/90 p-4">
      <button type="button" className="absolute inset-0" aria-label="Close image" onClick={onClose} />
      <div className="relative z-10 w-full max-w-5xl">
        <div className="mb-3 flex justify-end">
          <button type="button" onClick={onClose} className="text-xs uppercase tracking-[0.16em] text-ivory">
            Close
          </button>
        </div>
        <div
          className={`relative max-h-[80vh] overflow-auto p-4 md:p-6 ${
            floorplan ? "floorplan-surface floorplan-frame" : "bg-bathysmal-mid"
          }`}
        >
          {floorplan ? (
            // Native img keeps mix-blend-mode reliable across browsers.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              className="floorplan-blend mx-auto h-auto max-h-[74vh] w-auto max-w-full object-contain"
            />
          ) : (
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              className="mx-auto h-auto max-h-[74vh] w-auto max-w-full object-contain"
            />
          )}
        </div>
        {image.caption ? (
          <p className="mt-3 text-center text-sm tracking-wide text-ivory/85">{image.caption}</p>
        ) : null}
      </div>
    </div>
  );
}
