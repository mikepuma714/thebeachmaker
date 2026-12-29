"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "bm-v2-loader-seen";

/** Brief facade line-draw, first visit per session, desktop only, non-blocking. */
export function SiteLoader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 1023px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }
    setShow(true);
    const t = window.setTimeout(() => setShow(false), 900);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-linen"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 200 120"
        className="h-16 w-28 text-ink"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <path
          d="M20 95 L40 55 L55 70 L80 30 L100 55 L120 25 L145 60 L160 48 L180 95 Z"
          className="loader-draw"
        />
        <path d="M20 95 H180" className="loader-draw" style={{ animationDelay: "0.15s" }} />
      </svg>
    </div>
  );
}
