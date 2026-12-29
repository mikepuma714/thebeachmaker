"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ELEVATION_IMAGES,
  FLOOR_PLAN_IMAGES,
  getUnitLocation,
} from "@/data/unitLocations";

type Props = {
  unit: string;
  floor: number;
  onClose: () => void;
};

function PlanMarker({
  xPct,
  yPct,
  reducedMotion,
}: {
  xPct: number;
  yPct: number;
  reducedMotion: boolean;
}) {
  return (
    <span
      className="pointer-events-none absolute z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-redington shadow-lg"
      style={{ left: `${xPct}%`, top: `${yPct}%` }}
      aria-hidden
    >
      {!reducedMotion ? (
        <span className="absolute inset-0 animate-ping rounded-full bg-redington/60" />
      ) : null}
    </span>
  );
}

export function BuildingPlanLightbox({ unit, floor, onClose }: Props) {
  const loc = getUnitLocation(unit);
  const planSrc = FLOOR_PLAN_IMAGES[floor];
  const rendering = loc?.rendering;
  const elevationSrc = rendering ? ELEVATION_IMAGES[rendering.side] : null;
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-bathysmal/90 p-4 md:p-8"
      role="dialog"
      aria-modal
      aria-labelledby="plan-lightbox-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-sm bg-linen p-5 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="plan-lightbox-title" className="font-serif text-2xl text-ink">
            Residence {unit}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 shrink-0 border border-ink/20 px-4 py-2 text-xs uppercase tracking-[0.16em] text-ink hover:bg-ink/5"
          >
            Close
          </button>
        </div>

        <div className="mt-6 space-y-8">
          {elevationSrc && rendering ? (
            <div className="relative w-full bg-bathysmal/5">
              <div className="relative w-full">
                <Image
                  src={elevationSrc}
                  alt=""
                  width={1600}
                  height={1200}
                  className="h-auto w-full object-contain"
                  sizes="(min-width: 768px) 800px, 100vw"
                />
                <PlanMarker
                  xPct={rendering.xPct}
                  yPct={rendering.yPct}
                  reducedMotion={reducedMotion}
                />
              </div>
            </div>
          ) : null}

          {planSrc && loc?.plan ? (
            <div className="relative w-full bg-bathysmal/5">
              <div className="relative w-full">
                <Image
                  src={planSrc}
                  alt=""
                  width={2000}
                  height={1400}
                  className="h-auto w-full object-contain"
                  sizes="(min-width: 768px) 800px, 100vw"
                />
                <PlanMarker
                  xPct={loc.plan.xPct}
                  yPct={loc.plan.yPct}
                  reducedMotion={reducedMotion}
                />
              </div>
            </div>
          ) : planSrc ? (
            <div className="relative w-full bg-bathysmal/5">
              <Image
                src={planSrc}
                alt=""
                width={2000}
                height={1400}
                className="h-auto w-full object-contain"
                sizes="(min-width: 768px) 800px, 100vw"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}