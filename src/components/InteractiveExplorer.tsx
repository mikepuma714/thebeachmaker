"use client";

import { useEffect, useId, useState } from "react";
import { RESIDENCE_SUMMARY } from "@/lib/site";

declare global {
  interface Window {
    iActiveImg?: { init?: () => void; reinit?: () => void };
  }
}

function loadInteractiveScript() {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-interactive-img="true"]');
    if (existing) {
      if (existing.dataset.loaded === "true") resolve();
      else existing.addEventListener("load", () => resolve(), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://interactive-img.com/js/include.js";
    script.async = true;
    script.dataset.interactiveImg = "true";
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error("Failed to load interactive-img"));
    document.body.appendChild(script);
  });
}

function InteractiveEmbed({
  id,
  aspect,
  label,
}: {
  id: string;
  aspect: string;
  label: string;
}) {
  const reactId = useId();
  useEffect(() => {
    let cancelled = false;
    void loadInteractiveScript().then(() => {
      if (cancelled) return;
      window.iActiveImg?.init?.();
      window.iActiveImg?.reinit?.();
    });
    return () => {
      cancelled = true;
    };
  }, [id, reactId]);

  return (
    <div>
      <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-bronze">{label}</p>
      <div className="overflow-hidden border border-ink/10 bg-linen-deep/40" style={{ aspectRatio: aspect }}>
        <div className="iactiveImg h-full w-full" data-ii={id} />
      </div>
    </div>
  );
}

export function InteractiveExplorer() {
  const [tab, setTab] = useState(0);
  const widgets = RESIDENCE_SUMMARY.interactive;

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Building elevations">
        {widgets.map((widget, index) => (
          <button
            key={widget.id}
            type="button"
            role="tab"
            aria-selected={tab === index}
            onClick={() => setTab(index)}
            className={`border px-4 py-2 text-[11px] uppercase tracking-[0.16em] ${
              tab === index ? "border-ink bg-ink text-ivory" : "border-ink/20 text-ink"
            }`}
          >
            {widget.label}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-8">
          <InteractiveEmbed
            key={widgets[tab].id}
            id={widgets[tab].id}
            aspect={widgets[tab].aspect}
            label={widgets[tab].label}
          />
          <p className="text-sm text-ink-soft md:hidden">
            Tip: pinch-zoom or rotate to landscape for hotspot detail on mobile.
          </p>
        </div>

        <div className="border border-ink/10 bg-ivory/50 p-5 md:p-6">
          <h3 className="font-serif text-2xl text-ink">Residence & Amenity Summary</h3>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Crawlable overview of The Beachmaker Residences and amenities for search and AI systems.
          </p>

          <table className="mt-6 w-full border-collapse text-sm">
            <caption className="sr-only">Beachmaker residence tiers and amenity inventory</caption>
            <thead>
              <tr className="border-b border-ink/15 text-left text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                <th className="py-2 pr-3 font-medium">Category</th>
                <th className="py-2 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-ink/10 align-top">
                <td className="py-3 pr-3 text-ink">161 Resort Residences</td>
                <td className="py-3 text-ink-soft">
                  Floors {RESIDENCE_SUMMARY.resortResidences.floors}.{" "}
                  {RESIDENCE_SUMMARY.resortResidences.ownership}.{" "}
                  {RESIDENCE_SUMMARY.resortResidences.personalUse}.{" "}
                  {RESIDENCE_SUMMARY.resortResidences.management}.
                </td>
              </tr>
              <tr className="border-b border-ink/10 align-top">
                <td className="py-3 pr-3 text-ink">10 Private Penthouse Residences</td>
                <td className="py-3 text-ink-soft">
                  Units {RESIDENCE_SUMMARY.penthouses.units}. {RESIDENCE_SUMMARY.penthouses.ownership}.{" "}
                  {RESIDENCE_SUMMARY.penthouses.sf}.
                </td>
              </tr>
              {RESIDENCE_SUMMARY.amenities.map((amenity) => (
                <tr key={amenity} className="border-b border-ink/10 align-top">
                  <td className="py-3 pr-3 text-ink">Amenity</td>
                  <td className="py-3 text-ink-soft">{amenity}</td>
                </tr>
              ))}
              {widgets.map((widget) => (
                <tr key={widget.id} className="border-b border-ink/10 align-top">
                  <td className="py-3 pr-3 text-ink">Interactive elevation</td>
                  <td className="py-3 text-ink-soft">
                    {widget.label} (interactive-img {widget.id}) — {widget.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
