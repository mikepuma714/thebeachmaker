"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { formatUsdClient } from "@/components/availability/formatUsd";
import {
  ELEVATION_IMAGES,
  FLOOR_PLAN_IMAGES,
  getUnitLocation,
  type UnitSide,
} from "@/data/unitLocations";
import type { PublicUnit } from "@/lib/availability/types";
import {
  PROJECTION_DISCLOSURE,
  PROJECTION_UNIT_SPECIFIC_NOTE,
} from "@/lib/projections";
import { lockPageScroll } from "@/lib/page-scroll-lock";

type Props = {
  unit: PublicUnit;
  floorplanSrc: string | null;
  projectionUrls: { suites: string; kingQueen: string };
  onClose: () => void;
};

/** Vertical window of each source elevation, in image coordinates (0–1). */
const ELEVATION_CROP: Record<UnitSide, { top: number; bottom: number }> = {
  street: { top: 0.63, bottom: 0.91 },
  gulf: { top: 0.29, bottom: 0.68 },
};

const ELEVATION_SIZE: Record<UnitSide, { width: number; height: number }> = {
  street: { width: 1600, height: 1194 },
  gulf: { width: 1600, height: 1183 },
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
      data-marker-x={xPct}
      data-marker-y={yPct}
    >
      <span className="absolute left-0 top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ivory bg-redington shadow-[0_0_0_3px_rgba(29,37,45,0.35)]" />
      <span className="absolute left-0 top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-redington/40 motion-safe:animate-[markerPulse_1.6s_ease-out_infinite] motion-reduce:hidden" />
      <span
        className={`absolute top-0 whitespace-nowrap rounded-sm bg-bathysmal px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-ivory shadow-md ${
          side === "left" ? "right-3 translate-y-[-50%]" : "left-3 translate-y-[-50%]"
        }`}
      >
        {label}
      </span>
    </span>
  );
}

function ElevationFrame({
  side,
  src,
  xPct,
  yPct,
  label,
}: {
  side: UnitSide;
  src: string;
  xPct: number;
  yPct: number;
  label: string;
}) {
  const crop = ELEVATION_CROP[side];
  const size = ELEVATION_SIZE[side];
  const cropHeight = crop.bottom - crop.top;
  const aspect = size.width / (size.height * cropHeight);
  const imageLayerStyle = {
    height: `${100 / cropHeight}%`,
    top: `${(-crop.top / cropHeight) * 100}%`,
  };
  const scrollRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState<number | null>(null);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const layout = () => {
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      const minHeight = mobile ? 168 : 0;
      const naturalHeight = scroller.clientWidth / aspect;
      const height = Math.max(naturalHeight, minHeight);
      setFrameWidth(height * aspect);
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(scroller);
    return () => ro.disconnect();
  }, [aspect]);

  useEffect(() => {
    const scroller = scrollRef.current;
    const marker = scroller?.querySelector<HTMLElement>("[data-plan-marker]");
    if (!scroller || !marker || frameWidth == null) return;
    const markerBox = marker.getBoundingClientRect();
    const scrollBox = scroller.getBoundingClientRect();
    const center =
      scroller.scrollLeft +
      (markerBox.left - scrollBox.left) -
      scroller.clientWidth / 2 +
      markerBox.width / 2;
    scroller.scrollLeft = Math.max(0, center);
  }, [frameWidth, xPct, yPct]);

  return (
    <figure>
      {/* Label ABOVE the image — never overlaid on the rendering */}
      <figcaption className="mb-2 text-[11px] uppercase tracking-[0.16em] text-ivory/70">
        {side === "gulf" ? "Gulf side" : "Street side"} · {label}
      </figcaption>
      <div ref={scrollRef} className="overflow-x-auto" data-elevation-scroll>
        <div
          className="relative overflow-hidden bg-bathysmal-mid"
          style={{
            width: frameWidth ? `${frameWidth}px` : "100%",
            aspectRatio: `${size.width} / ${size.height * cropHeight}`,
          }}
          data-lightbox-elevation
          data-elevation-side={side}
        >
          <div className="absolute left-0 w-full" style={imageLayerStyle} data-elevation-image>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              width={size.width}
              height={size.height}
              className="absolute inset-0 h-full w-full max-w-none object-cover"
              style={{
                objectFit: "cover",
                objectPosition: `${xPct}% ${((crop.top + crop.bottom) / 2) * 100}%`,
              }}
              draggable={false}
            />
            <UnitMarker xPct={xPct} yPct={yPct} label={label} side={xPct > 70 ? "left" : "right"} />
          </div>
        </div>
      </div>
    </figure>
  );
}

export function BuildingPlanLightbox({ unit, floorplanSrc, projectionUrls, onClose }: Props) {
  const loc = getUnitLocation(unit.unit);
  const planSrc = FLOOR_PLAN_IMAGES[unit.floor];
  const planSize = unit.floor === 8 ? { width: 3400, height: 2200 } : { width: 5100, height: 3300 };
  const rendering = loc?.rendering;
  const elevationSrc = rendering ? ELEVATION_IMAGES[rendering.side] : null;
  const planScrollRef = useRef<HTMLDivElement>(null);
  const label = `Residence ${unit.unit}`;
  const markerSide = loc?.plan && loc.plan.xPct > 70 ? "left" : ("right" as const);
  const projectionHref =
    unit.tierId === "standard" ? projectionUrls.kingQueen : projectionUrls.suites;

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
    const unlock = lockPageScroll();
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-bathysmal/92 p-3 md:p-8"
      role="dialog"
      aria-modal
      aria-labelledby="plan-lightbox-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94svh] w-full max-w-5xl flex-col overflow-x-clip overflow-y-hidden bg-bathysmal text-ivory shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-lightbox-panel
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-bathysmal px-5 py-4 md:px-8">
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

        <div className="min-h-0 flex-1 overflow-y-auto" data-lightbox-scroll>
          <div className="space-y-8 px-5 py-6 md:px-8 md:py-8">
            {elevationSrc && rendering ? (
              <ElevationFrame
                side={rendering.side}
                src={elevationSrc}
                xPct={rendering.xPct}
                yPct={rendering.yPct}
                label={label}
              />
            ) : null}

            {planSrc ? (
              <div data-lightbox-plan>
                <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-ivory/55">
                  Level {unit.floor} floor plan
                </p>
                <div
                  ref={planScrollRef}
                  className="overflow-x-auto p-2 md:p-3"
                  style={{ background: "#E7E0D0" }}
                >
                  <div className="relative min-w-[40rem] md:min-w-0" style={{ background: "#E7E0D0" }}>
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

            {floorplanSrc ? (
              <div data-lightbox-unit-floorplan>
                <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-ivory/55">
                  Residence floor plan
                </p>
                <div className="relative aspect-[4/3] overflow-hidden p-4" style={{ background: "#E7E0D0" }}>
                  <Image
                    src={floorplanSrc}
                    alt=""
                    fill
                    className="object-contain p-2 mix-blend-multiply"
                    sizes="(min-width: 768px) 720px, 100vw"
                  />
                </div>
              </div>
            ) : null}

            <div className="grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2" data-lightbox-math>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/55">Purchase price</p>
                <p className="mt-2 font-serif text-3xl tabular-nums">{unit.priceLabel}</p>
                <p className="mt-2 text-sm text-ivory/80">
                  {unit.acSqft.toLocaleString()} SF AC
                  {unit.balconySqft > 0 ? ` · ${unit.balconySqft.toLocaleString()} SF balcony` : ""}
                  {" · "}
                  {unit.totalSqft.toLocaleString()} SF total
                </p>
                {unit.sleepsLabel ? (
                  <p className="mt-1 text-sm text-ivory/70">{unit.sleepsLabel}</p>
                ) : null}
              </div>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
                  <dt className="text-ivory/65">$5,000 at signing</dt>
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
                  <dd className="tabular-nums">{formatUsdClient(unit.deposit.totalDeposit20Pct)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ivory/65">Balance at closing (80%)</dt>
                  <dd className="tabular-nums">{formatUsdClient(unit.deposit.dueAtClosing80Pct)}</dd>
                </div>
              </dl>
            </div>

            <div className="border-t border-white/10 pt-6" data-lightbox-projections>
              <a
                href={projectionHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center border border-ivory/40 bg-ivory px-5 py-3 text-xs uppercase tracking-[0.16em] text-bathysmal hover:bg-linen"
              >
                Show me the 3rd party projections
              </a>
              <p className="mt-4 max-w-2xl text-[11px] leading-relaxed text-ivory/65">
                {PROJECTION_DISCLOSURE}
              </p>
              <p className="mt-3 max-w-2xl text-[11px] leading-relaxed text-ivory/65">
                {PROJECTION_UNIT_SPECIFIC_NOTE}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
