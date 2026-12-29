"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  ELEVATION_IMAGES,
  FLOOR_PLAN_IMAGES,
  getUnitLocation,
} from "@/data/unitLocations";
import { formatUsdClient } from "@/components/v3/v3Usd";
import type { V3PublicUnit } from "@/lib/v3/types";

type Props = {
  unit: V3PublicUnit;
  onClose: () => void;
};

function UnitMarker({
  xPct,
  yPct,
  label,
  side = "right",
}: {
  xPct: number;
  yPct: number;
  label: string;
  side?: "left" | "right";
}) {
  return (
    <span
      className="pointer-events-none absolute z-10"
      style={{ left: `${xPct}%`, top: `${yPct}%` }}
      aria-hidden
      data-plan-marker
    >
      <span className="absolute left-0 top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ivory bg-redington shadow-[0_0_0_3px_rgba(29,37,45,0.35)]" />
      <span className="absolute left-0 top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-redington/40 motion-safe:animate-[markerPulse_1.6s_ease-out_infinite] motion-reduce:hidden" />
      <span
        className={`absolute top-0 whitespace-nowrap rounded-sm bg-bathysmal px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-ivory shadow-md ${
          side === "left"
            ? "right-3 translate-y-[-50%]"
            : "left-3 translate-y-[-50%]"
        }`}
      >
        {label}
      </span>
    </span>
  );
}

export function BuildingPlanLightbox({ unit, onClose }: Props) {
  const loc = getUnitLocation(unit.unit);
  const planSrc = FLOOR_PLAN_IMAGES[unit.floor];
  const planSize = unit.floor === 8 ? { width: 3400, height: 2200 } : { width: 5100, height: 3300 };
  const rendering = loc?.rendering;
  const elevationSrc = rendering ? ELEVATION_IMAGES[rendering.side] : null;
  const elevationSize =
    rendering?.side === "street" ? { width: 1600, height: 1194 } : { width: 1600, height: 1183 };
  const planScrollRef = useRef<HTMLDivElement>(null);
  const label = `Residence ${unit.unit}`;
  const markerSide =
    loc?.plan && loc.plan.xPct > 70 ? "left" : ("right" as const);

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
  }, [unit.unit, loc?.plan?.xPct]);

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
      className="fixed inset-0 z-[80] flex items-center justify-center bg-bathysmal/92 p-3 md:p-8"
      role="dialog"
      aria-modal
      aria-labelledby="plan-lightbox-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[94vh] w-full max-w-5xl overflow-y-auto bg-bathysmal text-ivory shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-lightbox-panel
      >
        <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-white/10 bg-bathysmal/95 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <h2 id="plan-lightbox-title" className="font-serif text-2xl md:text-3xl">
              {label}
            </h2>
            <p className="mt-1 text-sm text-ivory/75">
              Floor {unit.floor} · {unit.totalSqft.toLocaleString()} SF total · {unit.priceLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 shrink-0 border border-white/25 px-4 py-2 text-xs uppercase tracking-[0.16em] text-ivory hover:bg-white/10"
          >
            Close
          </button>
        </div>

        <div className="space-y-8 px-5 py-6 md:px-8 md:py-8">
          {elevationSrc && rendering ? (
            <div data-lightbox-elevation>
              <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-ivory/55">
                On the building · {rendering.side === "gulf" ? "Gulf side" : "Street front"}
              </p>
              <div className="relative w-full overflow-hidden bg-bathysmal-mid">
                <Image
                  src={elevationSrc}
                  alt=""
                  width={elevationSize.width}
                  height={elevationSize.height}
                  className="h-auto w-full"
                  sizes="(min-width: 768px) 960px, 100vw"
                  priority
                />
                <UnitMarker
                  xPct={rendering.xPct}
                  yPct={rendering.yPct}
                  label={label}
                  side={rendering.xPct > 70 ? "left" : "right"}
                />
              </div>
            </div>
          ) : null}

          {planSrc ? (
            <div data-lightbox-plan>
              <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-ivory/55">
                Level {unit.floor} floor plan
              </p>
              <div
                ref={planScrollRef}
                className="overflow-x-auto bg-linen-deep p-2 md:p-3"
              >
                <div className="relative min-w-[40rem] bg-linen-deep md:min-w-0">
                  <Image
                    src={planSrc}
                    alt=""
                    width={planSize.width}
                    height={planSize.height}
                    className="h-auto w-full mix-blend-multiply contrast-[0.97]"
                    sizes="(min-width: 768px) 960px, 640px"
                    onLoad={scrollPlanToMarker}
                  />
                  {loc?.plan ? (
                    <UnitMarker
                      xPct={loc.plan.xPct}
                      yPct={loc.plan.yPct}
                      label={label}
                      side={markerSide}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          <div className="grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2" data-lightbox-math>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/55">Residence</p>
              <p className="mt-2 font-serif text-3xl tabular-nums">{unit.priceLabel}</p>
              <p className="mt-2 text-sm text-ivory/80">
                {unit.acSqft.toLocaleString()} SF AC
                {unit.balconySqft > 0
                  ? ` · ${unit.balconySqft.toLocaleString()} SF balcony`
                  : ""}
                {" · "}
                {unit.totalSqft.toLocaleString()} SF total
              </p>
              {unit.sleepsLabel ? (
                <p className="mt-1 text-sm text-ivory/70">{unit.sleepsLabel}</p>
              ) : null}
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-ivory/65">Due at signing</dt>
                <dd className="tabular-nums">{formatUsdClient(unit.deposit.dueAtSigning)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-ivory/65">Top-up after 15-day review</dt>
                <dd className="tabular-nums">
                  {formatUsdClient(unit.deposit.additionalAfter15DayReview)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-ivory/65">20% total deposit</dt>
                <dd className="tabular-nums">
                  {formatUsdClient(unit.deposit.totalDeposit20Pct)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ivory/65">Due at closing (80%)</dt>
                <dd className="tabular-nums">
                  {formatUsdClient(unit.deposit.dueAtClosing80Pct)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
