"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { RESIDENCE_SUMMARY } from "@/lib/site";

const STATIC_ELEVATIONS: Record<
  string,
  { src: string; alt: string; width: number; height: number }
> = {
  "63028": {
    src: "/images/exterior-gulf-side-pool-deck.webp",
    alt: "Gulf-side and pool elevation of The Beachmaker Residences in Madeira Beach",
    width: 1600,
    height: 1183,
  },
  "63019": {
    src: "/images/exterior-street-front.webp",
    alt: "Street-front elevation of The Beachmaker at Madeira Beach Town Center",
    width: 1600,
    height: 1194,
  },
};

function buildSrcDoc(id: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    html, body {
      margin: 0;
      padding: 0;
      background: transparent;
      overflow: hidden;
    }
    .iactiveImg {
      position: relative;
      width: 100%;
      line-height: 1;
    }
    .iactiveImg img {
      width: 100% !important;
      height: auto !important;
      display: block;
      padding: 0 !important;
    }
  </style>
</head>
<body>
  <div class="iactiveImg" data-ii="${id}"></div>
  <script src="https://interactive-img.com/js/include.js"><\/script>
</body>
</html>`;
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
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [failed, setFailed] = useState(false);

  const syncHeight = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc) return;
    const img = doc.querySelector<HTMLImageElement>(".iactiveImg img");
    if (img && img.naturalWidth > 0) {
      const height = Math.ceil(iframe.clientWidth * (img.naturalHeight / img.naturalWidth));
      if (height > 0) iframe.style.height = `${height}px`;
      setFailed(false);
      return;
    }
    const widget = doc.querySelector<HTMLElement>(".iactiveImg");
    if (widget && widget.offsetHeight > 40) {
      iframe.style.height = `${widget.offsetHeight}px`;
    }
  }, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    let tries = 0;
    let timer: number | undefined;

    const poll = () => {
      if (cancelled) return;
      syncHeight();
      const doc = iframe.contentDocument;
      const img = doc?.querySelector<HTMLImageElement>(".iactiveImg img");
      const ready = Boolean(img && img.naturalWidth > 0 && img.getBoundingClientRect().height > 40);
      tries += 1;
      if (ready || tries > 40) {
        if (!ready) setFailed(true);
        return;
      }
      timer = window.setTimeout(poll, 250);
    };

    const onLoad = () => {
      tries = 0;
      poll();
    };

    iframe.addEventListener("load", onLoad);
    timer = window.setTimeout(poll, 300);

    return () => {
      cancelled = true;
      iframe.removeEventListener("load", onLoad);
      if (timer) window.clearTimeout(timer);
    };
  }, [id, syncHeight]);

  useEffect(() => {
    const onResize = () => syncHeight();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [syncHeight]);

  return (
    <div id={`interactive-${id}`} className="hidden md:block">
      <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-bronze">{label}</p>
      <div
        className="overflow-hidden border border-ink/10 bg-linen-deep/40"
        style={{ aspectRatio: aspect }}
      >
        <iframe
          ref={iframeRef}
          title={label}
          srcDoc={buildSrcDoc(id)}
          className="block h-full w-full border-0"
          style={{ width: "100%", height: "100%" }}
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="fullscreen"
        />
      </div>
      {failed ? (
        <p className="mt-2 text-sm text-redington">
          Interactive elevation {id} failed to load. Refresh the page or open on a larger screen.
        </p>
      ) : null}
    </div>
  );
}

function StaticElevation({
  id,
  label,
  detail,
}: {
  id: string;
  label: string;
  detail: string;
}) {
  const image = STATIC_ELEVATIONS[id];
  if (!image) return null;
  return (
    <div data-elevation-static={id}>
      <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-bronze">{label}</p>
      <div className="relative overflow-hidden border border-ink/10 bg-linen-deep/40">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          className="h-auto w-full object-cover"
          sizes="(min-width: 1024px) 55vw, 100vw"
        />
      </div>
      <p className="mt-3 text-sm leading-6 text-ink-soft">{detail}</p>
    </div>
  );
}

function summaryRows(
  widgets: (typeof RESIDENCE_SUMMARY)["interactive"],
): { label: string; detail: string }[] {
  return [
    {
      label: "161 Resort Residences",
      detail: `Floors ${RESIDENCE_SUMMARY.resortResidences.floors}. ${RESIDENCE_SUMMARY.resortResidences.ownership}. ${RESIDENCE_SUMMARY.resortResidences.personalUse}. ${RESIDENCE_SUMMARY.resortResidences.management}.`,
    },
    {
      label: "10 Private Penthouse Residences",
      detail: `Units ${RESIDENCE_SUMMARY.penthouses.units}. ${RESIDENCE_SUMMARY.penthouses.ownership}. ${RESIDENCE_SUMMARY.penthouses.sf}.`,
    },
    ...RESIDENCE_SUMMARY.amenities.map((amenity) => ({
      label: "Amenity",
      detail: amenity,
    })),
    ...widgets.map((widget) => ({
      label: "Elevation",
      detail: `${widget.label} — ${widget.detail}`,
    })),
  ];
}

export function InteractiveExplorer() {
  const widgets = RESIDENCE_SUMMARY.interactive;
  const [tab, setTab] = useState(0);
  const rows = summaryRows(widgets);

  function focusWidget(index: number) {
    setTab(index);
    const target =
      document.getElementById(`interactive-${widgets[index].id}`) ||
      document.querySelector(`[data-elevation-static="${widgets[index].id}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Building elevations">
        {widgets.map((widget, index) => (
          <button
            key={widget.id}
            type="button"
            role="tab"
            aria-selected={tab === index}
            onClick={() => focusWidget(index)}
            className={`min-h-11 border px-4 py-2 text-[11px] uppercase tracking-[0.16em] ${
              tab === index ? "border-ink bg-ink text-ivory" : "border-ink/20 text-ink"
            }`}
          >
            {widget.label}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-10">
          {/* Mobile/tablet: clean static elevations — no hotspot cluster */}
          <div className="space-y-10 md:hidden">
            {widgets.map((widget) => (
              <StaticElevation
                key={`static-${widget.id}`}
                id={widget.id}
                label={widget.label}
                detail={widget.detail}
              />
            ))}
            <p className="text-sm leading-6 text-ink-soft">
              Explore the interactive floor map on desktop, or{" "}
              <Link href="/#renderings" className="text-bronze underline-offset-4 hover:underline">
                browse the Rendering Explorer
              </Link>{" "}
              and{" "}
              <Link href="/floor-plans" className="text-bronze underline-offset-4 hover:underline">
                Floor Plans
              </Link>
              .
            </p>
          </div>

          {/* Desktop: interactive-img embeds stay mounted for include.js */}
          {widgets.map((widget) => (
            <InteractiveEmbed
              key={widget.id}
              id={widget.id}
              aspect={widget.aspect}
              label={widget.label}
            />
          ))}
        </div>

        <div className="border border-ink/10 bg-ivory/50 p-5 md:p-6 lg:sticky lg:top-28 lg:self-start">
          <h3 className="font-serif text-2xl text-ink">Residence & Amenity Summary</h3>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            At-a-glance overview of The Beachmaker Residences, Private Penthouse Residences, and resort amenities.
          </p>

          {/* Mobile (<640px): stacked label/value cards */}
          <ul className="mt-6 space-y-3 sm:hidden" data-summary-cards>
            {rows.map((row) => (
              <li
                key={`${row.label}-${row.detail}`}
                className="border border-ink/10 bg-linen/40 px-4 py-3"
              >
                <p className="text-[11px] uppercase tracking-[0.14em] text-bronze">{row.label}</p>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{row.detail}</p>
              </li>
            ))}
          </ul>

          {/* sm+: compact table */}
          <div className="mt-6 hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[18rem] border-collapse text-sm">
              <caption className="sr-only">Beachmaker residence tiers and amenity inventory</caption>
              <thead>
                <tr className="border-b border-ink/15 text-left text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                  <th className="py-2 pr-3 font-medium">Category</th>
                  <th className="py-2 font-medium">Detail</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`${row.label}-${row.detail}`} className="border-b border-ink/10 align-top">
                    <td className="py-3 pr-3 text-ink">{row.label}</td>
                    <td className="py-3 text-ink-soft">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
