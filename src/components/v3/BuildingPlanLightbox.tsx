"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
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

function PlanMarker({ xPct, yPct }: { xPct: number; yPct: number }) {
  return (
    <span
      className="pointer-events-none absolute z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-redington shadow-lg"
      style={{ left: `${xPct}%`, top: `${yPct}%` }}
      aria-hidden
      data-plan-marker
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-redington/60 motion-reduce:hidden" />
    </span>
  );
}

export function BuildingPlanLightbox({ unit, floor, onClose }: Props) {
  const loc = getUnitLocation(unit);
  const planSrc = FLOOR_PLAN_IMAGES[floor];
  const planSize = floor === 8 ? { width: 3400, height: 2200 } : { width: 5100, height: 3300 };
  const rendering = loc?.rendering;
  const elevationSrc = rendering ? ELEVATION_IMAGES[rendering.side] : null;
  const elevationSize =
    rendering?.side === "street" ? { width: 1600, height: 1194 } : { width: 1600, height: 1183 };
  const planScrollRef = useRef<HTMLDivElement>(null);

  const scrollPlanToMarker = () => {
    const scroller = planScrollRef.current;
    const marker = scroller?.querySelector<HTMLElement>("[data-plan-marker]");
    if (!scroller || !marker) return;
    const markerBox = marker.getBoundingClientRect();
    const scrollBox = scroller.getBoundingClientRect();
    const center =
      scroller.scrollLeft +
      (markerBox.left - scrollBox.left) -
      scroller.clientWidth / 2 +
      markerBox.width / 2;
    scroller.scrollLeft = Math.max(0, center);
  };

  useEffect(() => {
    scrollPlanToMarker();
  }, [unit, loc?.plan?.xPct]);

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
          {planSrc && loc?.plan ? (
            <div ref={planScrollRef} className="overflow-x-auto bg-bathysmal/5">
              <div className="relative min-w-[40rem] md:min-w-0">
                <Image
                  src={planSrc}
                  alt=""
                  width={planSize.width}
                  height={planSize.height}
                  className="h-auto w-full"
                  sizes="(min-width: 768px) 800px, 640px"
                  onLoad={scrollPlanToMarker}
                />
                <PlanMarker xPct={loc.plan.xPct} yPct={loc.plan.yPct} />
              </div>
            </div>
          ) : planSrc ? (
            <div className="overflow-x-auto bg-bathysmal/5">
              <Image
                src={planSrc}
                alt=""
                width={planSize.width}
                height={planSize.height}
                className="h-auto w-full min-w-[40rem] md:min-w-0"
                sizes="(min-width: 768px) 800px, 640px"
              />
            </div>
          ) : null}

          {elevationSrc && rendering ? (
            <div className="relative w-full bg-bathysmal/5">
              <Image
                src={elevationSrc}
                alt=""
                width={elevationSize.width}
                height={elevationSize.height}
                className="h-auto w-full"
                sizes="(min-width: 768px) 800px, 100vw"
              />
              <PlanMarker xPct={rendering.xPct} yPct={rendering.yPct} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}