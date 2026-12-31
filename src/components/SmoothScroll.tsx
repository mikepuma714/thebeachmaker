"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { forwardScrollKeys, syncScrollerHeight } from "@/lib/sticky-scroll";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __beachmakerLenis?: Lenis;
  }
}

/**
 * Desktop-only smooth scroll. Mobile / coarse pointer keeps native momentum
 * scrolling inside #page-scroll.
 */
export function SmoothScroll() {
  useEffect(() => syncScrollerHeight(), []);
  useEffect(() => forwardScrollKeys(), []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    const coarse = window.matchMedia("(pointer: coarse)");

    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;

    const teardown = () => {
      if (onTick) {
        gsap.ticker.remove(onTick);
        onTick = null;
      }
      document.documentElement.classList.remove("lenis", "lenis-smooth", "lenis-stopped");
      if (lenis) {
        if (window.__beachmakerLenis === lenis) delete window.__beachmakerLenis;
        lenis.destroy();
        lenis = null;
      }
    };

    const setup = () => {
      teardown();
      ScrollTrigger.config({ ignoreMobileResize: true });
      // Desktop width only — never on coarse/touch (native iOS momentum required)
      if (motion.matches || !desktop.matches || coarse.matches) return;

      lenis = new Lenis({
        lerp: 0.08,
        wheelMultiplier: 0.8,
        touchMultiplier: 1,
        // Never hijack wheel/touch that originates inside overlays, drawers, or modals.
        prevent: (node) => Boolean(node.closest("[data-lenis-prevent]")),
      });

      window.__beachmakerLenis = lenis;
      document.documentElement.classList.add("lenis", "lenis-smooth");

      lenis.on("scroll", ScrollTrigger.update);

      onTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    };

    setup();
    motion.addEventListener("change", setup);
    desktop.addEventListener("change", setup);
    coarse.addEventListener("change", setup);

    return () => {
      motion.removeEventListener("change", setup);
      desktop.removeEventListener("change", setup);
      coarse.removeEventListener("change", setup);
      teardown();
    };
  }, []);

  return null;
}
