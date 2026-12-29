"use client";

import { useEffect, useState } from "react";
import type {
  ConciergeFloorplanAttachment,
  ConciergeInventoryUnitAttachment,
  ConciergeProjectionAttachment,
} from "@/lib/concierge-types";
import { lockPageScroll } from "@/lib/page-scroll-lock";

function FloorplanLightbox({
  plan,
  onClose,
}: {
  plan: ConciergeFloorplanAttachment;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const unlock = lockPageScroll();
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overscroll-contain bg-[#1D252D]/92 p-4"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      data-floorplan-lightbox
    >
      <button type="button" className="absolute inset-0" aria-label="Dismiss floor plan overlay" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-5xl pointer-events-auto overscroll-contain"
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
      >
        <div className="mb-3 flex items-center justify-between gap-3 text-[#E7E0D0]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#94795D]">Floor plan</p>
            <p className="font-serif text-xl">{plan.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-floorplan-close
            className="relative z-20 text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0]/85"
          >
            Close
          </button>
        </div>
        <div
          className="floorplan-surface floorplan-frame max-h-[80vh] overflow-auto overscroll-contain p-4 md:p-6"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plan.imageUrl}
            alt={plan.title}
            className="floorplan-blend mx-auto h-auto max-h-[72vh] w-auto max-w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}

function ProjectionModal({
  doc,
  onClose,
}: {
  doc: ConciergeProjectionAttachment;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const unlock = lockPageScroll();
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overscroll-contain bg-[#1D252D]/92 p-3 sm:p-6"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      data-projection-modal-backdrop
    >
      <button type="button" className="absolute inset-0" aria-label="Close projection" onClick={onClose} />
      <div
        className="relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain border border-[#94795D]/40 bg-[#E7E0D0] text-[#1D252D]"
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        data-projection-modal
      >
        <div className="flex items-start justify-between gap-3 bg-[#1D252D] px-5 py-4 text-[#E7E0D0]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#94795D]">
              Davidson Hospitality Group — 3rd-Party Projection
            </p>
            <p className="mt-1 font-serif text-2xl">{doc.title}</p>
            <p className="mt-1 text-xs text-[#E7E0D0]/75">{doc.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0]/85"
          >
            Close
          </button>
        </div>
        <div className="h-0.5 bg-[#94795D]" />
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-5">
          {doc.metrics.map((metric) => (
            <div
              key={metric.label}
              className={`border border-[#94795D]/35 bg-white/40 p-3 ${metric.highlight ? "sm:col-span-1" : ""}`}
            >
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#94795D]">{metric.label}</p>
              <p className="mt-1 font-serif text-xl">{metric.value}</p>
            </div>
          ))}
        </div>
        <div className="space-y-4 px-4 pb-5">
          {doc.sections.map((section) => (
            <div key={section.heading}>
              <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-[#94795D]">
                {section.heading}
              </p>
              <div className="border border-[#1D252D]/10 bg-white/35">
                {section.rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-baseline justify-between gap-3 border-t border-[#1D252D]/8 px-3 py-2 text-sm first:border-t-0"
                  >
                    <span>{row.label}</span>
                    <span className="font-medium tabular-nums">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p className="text-[12px] italic leading-5 text-[#1D252D]/75">{doc.disclaimer}</p>
          <a
            href={doc.downloadUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex bg-[#94795D] px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0]"
          >
            Download / Print PDF
          </a>
        </div>
      </div>
    </div>
  );
}

export function FloorplanCard({ plan }: { plan: ConciergeFloorplanAttachment }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <article
        className="overflow-hidden border border-[#94795D]/40 bg-[#E7E0D0]"
        data-concierge-floorplan={plan.id}
      >
        <div className="bg-[#1D252D] px-3 py-2 text-[#E7E0D0]">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#94795D]">Floor plan</p>
          <p className="font-serif text-base leading-tight">{plan.title}</p>
          <p className="mt-0.5 text-[11px] text-[#E7E0D0]/75">{plan.subtitle}</p>
        </div>
        <button
          type="button"
          className="floorplan-surface floorplan-frame block w-full p-3 text-left"
          onClick={() => setOpen(true)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plan.imageUrl}
            alt={plan.title}
            className="floorplan-blend mx-auto h-auto max-h-48 w-full object-contain"
          />
        </button>
        <div className="flex flex-wrap gap-1.5 px-3 pb-2">
          {plan.specs.map((spec) => (
            <span
              key={spec.label}
              className="border border-[#94795D]/35 bg-white/50 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#1D252D]"
            >
              {spec.label} {spec.value}
            </span>
          ))}
        </div>
        <div className="flex gap-2 px-3 pb-3">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="bg-[#1D252D] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#E7E0D0]"
          >
            Expand Full Screen
          </button>
          <a
            href={plan.imageUrl}
            target="_blank"
            rel="noreferrer"
            className="border border-[#94795D] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#1D252D]"
          >
            Open / Download
          </a>
        </div>
      </article>
      {open ? <FloorplanLightbox plan={plan} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

export function ProjectionCard({ doc }: { doc: ConciergeProjectionAttachment }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <article
        className="overflow-hidden border border-[#94795D]/45 bg-[#E7E0D0]"
        data-concierge-projection={doc.id}
      >
        <div className="bg-[#1D252D] px-3 py-3 text-[#E7E0D0]">
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#94795D]">
            Davidson Hospitality Group — 3rd-Party Projection
          </p>
          <p className="mt-1 font-serif text-lg leading-tight">{doc.title}</p>
          <p className="mt-1 text-[11px] text-[#E7E0D0]/75">{doc.subtitle}</p>
        </div>
        <div className="h-0.5 bg-[#94795D]" />
        <div className="grid grid-cols-2 gap-1.5 p-3 sm:grid-cols-3">
          {doc.metrics.map((metric) => (
            <div
              key={metric.label}
              className={`border border-[#94795D]/30 bg-white/40 p-2 ${metric.highlight ? "border-[#94795D]" : ""}`}
            >
              <p className="text-[9px] uppercase tracking-[0.12em] text-[#94795D]">{metric.label}</p>
              <p className="mt-0.5 font-serif text-base">{metric.value}</p>
            </div>
          ))}
        </div>
        {expanded ? (
          <div className="space-y-3 px-3 pb-2">
            {doc.sections.map((section) => (
              <div key={section.heading}>
                <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-[#94795D]">
                  {section.heading}
                </p>
                <div className="border border-[#1D252D]/10 bg-white/35">
                  {section.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-2 border-t border-[#1D252D]/8 px-2 py-1.5 text-[12px] first:border-t-0"
                    >
                      <span>{row.label}</span>
                      <span className="tabular-nums">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        <p className="px-3 pb-2 text-[11px] italic leading-4 text-[#1D252D]/70">{doc.disclaimer}</p>
        <div className="flex flex-wrap gap-2 px-3 pb-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="border border-[#94795D]/50 px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#1D252D]"
          >
            {expanded ? "Hide table" : "Expand table"}
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="bg-[#1D252D] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#E7E0D0]"
          >
            View Full Document
          </button>
          <a
            href={doc.downloadUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-[#94795D] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#E7E0D0]"
          >
            Download / Print PDF
          </a>
        </div>
      </article>
      {open ? <ProjectionModal doc={doc} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

export function InventoryUnitCard({
  unit,
  onViewDetails,
}: {
  unit: ConciergeInventoryUnitAttachment;
  onViewDetails?: (prompt: string) => void;
}) {
  return (
    <button
      type="button"
      className="block w-full overflow-hidden border border-[#94795D]/40 bg-[#E7E0D0] text-left transition-colors hover:border-[#94795D]"
      data-concierge-inventory={unit.unit}
      data-concierge-view-details={unit.unit}
      onClick={() => onViewDetails?.(unit.detailPrompt)}
    >
      <div className="flex items-start justify-between gap-3 bg-[#1D252D] px-3 py-2.5 text-[#E7E0D0]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#94795D]">
            Unit {unit.unit} · Floor {unit.floor}
          </p>
          <p className="mt-0.5 font-serif text-base leading-tight">{unit.type}</p>
          <p className="mt-0.5 text-[11px] text-[#E7E0D0]/75">{unit.category}</p>
        </div>
        <p className="shrink-0 font-serif text-lg tabular-nums text-[#cfaf87]">{unit.priceLabel}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 px-3 py-2.5">
        <span className="border border-[#94795D]/35 bg-white/50 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#1D252D]">
          AC {unit.acSqft.toLocaleString("en-US")} SF
        </span>
        <span className="border border-[#94795D]/35 bg-white/50 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#1D252D]">
          Balcony {unit.balconySqft.toLocaleString("en-US")} SF
        </span>
        <span className="border border-[#94795D]/35 bg-white/50 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#1D252D]">
          Total {unit.totalSqft.toLocaleString("en-US")} SF
        </span>
        {unit.sleepsLabel ? (
          <span className="border border-[#94795D]/55 bg-[#94795D]/15 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#1D252D]">
            {unit.sleepsLabel}
          </span>
        ) : null}
      </div>
      <div className="px-3 pb-3">
        <span className="inline-block bg-[#1D252D] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#E7E0D0]">
          View details
        </span>
      </div>
    </button>
  );
}
