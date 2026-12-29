"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __beachmakerLenis?: Lenis;
  }
}

export function SmoothScroll() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    // La Vida–style inertia: lerp (~0.08) eases each wheel tick toward target
    // over ~1s instead of duration snapping. wheelMultiplier softens ticks.
    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.6,
      // Never hijack wheel/touch that originates inside overlays, drawers, or modals.
      prevent: (node) => Boolean(node.closest("[data-lenis-prevent]")),
    });

    window.__beachmakerLenis = lenis;
    document.documentElement.classList.add("lenis", "lenis-smooth");

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      if (window.__beachmakerLenis === lenis) delete window.__beachmakerLenis;
      lenis.destroy();
    };
  }, []);

  return null;
}
