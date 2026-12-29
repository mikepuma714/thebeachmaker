"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const SESSION_KEY = "bm-v2-loader-seen";

/** Brand plate + counter, first visit per session, desktop only, &lt;1.2s. */
export function SiteLoader() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(0);
  const isHome = pathname === "/";

  useEffect(() => {
    if (isHome) return;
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
    const start = performance.now();
    const duration = 1050;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease out so it lands on 100 cleanly
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        window.setTimeout(() => setShow(false), 120);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [isHome]);

  if (isHome || !show) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-linen"
      aria-hidden="true"
      data-site-loader
    >
      <p className="font-serif text-3xl tracking-tight text-ink md:text-4xl">The Beachmaker</p>
      <p className="mt-2 text-[11px] uppercase tracking-[0.28em] text-ink-soft">Madeira Beach</p>
      <div className="editorial-rule mt-8 w-16" />
      <p className="mt-8 font-serif text-5xl tabular-nums text-ink md:text-6xl">
        {String(count).padStart(2, "0")}
      </p>
    </div>
  );
}
