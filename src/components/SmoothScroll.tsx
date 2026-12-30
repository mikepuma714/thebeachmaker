"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PAGE_SCROLL_ID } from "@/lib/scroll-root";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __beachmakerLenis?: Lenis;
  }
}

/**
 * Scroll stack mirrors La Vida (lavidagroup.com.au main.js):
 * - Desktop fine pointer: Lenis (smoothWheel) + ScrollTrigger, syncTouch:false
 * - Coarse/touch: NO Lenis touch hijack. Scroll a fixed-height `#page-scroll`
 *   container with ScrollTrigger.defaults({ scroller, pinType:"fixed" }) and
 *   ignoreMobileResize — same as La Vida's `.page-scroll` + `is-boxed` path.
 */
export function SmoothScroll() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const touchLike = window.matchMedia("(hover: none) and (pointer: coarse)");

    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;
    let scrollerEl: HTMLElement | null = null;
    let onScrollerScroll: (() => void) | null = null;

    const teardown = () => {
      if (onTick) {
        gsap.ticker.remove(onTick);
        onTick = null;
      }
      if (scrollerEl && onScrollerScroll) {
        scrollerEl.removeEventListener("scroll", onScrollerScroll);
        onScrollerScroll = null;
      }
      document.documentElement.classList.remove(
        "lenis",
        "lenis-smooth",
        "lenis-stopped",
        "is-touch-scroll",
      );
      ScrollTrigger.defaults({ scroller: undefined, pinType: undefined });
      if (lenis) {
        if (window.__beachmakerLenis === lenis) delete window.__beachmakerLenis;
        lenis.destroy();
        lenis = null;
      }
      scrollerEl = null;
    };

    const setup = () => {
      teardown();

      ScrollTrigger.config({
        ignoreMobileResize: true,
        autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
      });

      scrollerEl = document.getElementById(PAGE_SCROLL_ID);

      // La Vida Ve path: coarse/touch → boxed page-scroll + pinType fixed (no transform pin)
      const useTouchScroll =
        !motion.matches &&
        Boolean(scrollerEl) &&
        (touchLike.matches || coarse.matches || ("ontouchstart" in window && !desktop.matches));

      if (useTouchScroll && scrollerEl) {
        document.documentElement.classList.add("is-touch-scroll");
        ScrollTrigger.defaults({ scroller: scrollerEl, pinType: "fixed" });
        onScrollerScroll = () => ScrollTrigger.update();
        scrollerEl.addEventListener("scroll", onScrollerScroll, { passive: true });
        // Defer refresh so section ScrollTriggers mount with the same scroller defaults.
        requestAnimationFrame(() => ScrollTrigger.refresh());
        return;
      }

      // Desktop width only — never on coarse/touch (native momentum required)
      if (motion.matches || !desktop.matches || coarse.matches) {
        ScrollTrigger.refresh();
        return;
      }

      lenis = new Lenis({
        lerp: 0.08,
        wheelMultiplier: 0.8,
        touchMultiplier: 1,
        syncTouch: false,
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
      ScrollTrigger.refresh();
    };

    setup();
    motion.addEventListener("change", setup);
    desktop.addEventListener("change", setup);
    coarse.addEventListener("change", setup);
    touchLike.addEventListener("change", setup);

    return () => {
      motion.removeEventListener("change", setup);
      desktop.removeEventListener("change", setup);
      coarse.removeEventListener("change", setup);
      touchLike.removeEventListener("change", setup);
      teardown();
    };
  }, []);

  return null;
}
