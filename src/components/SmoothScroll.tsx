"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.6,
    });

    document.documentElement.classList.add("lenis", "lenis-smooth");

    let raf = 0;
    function frame(time: number) {
      lenis.raf(time);
      raf = window.requestAnimationFrame(frame);
    }
    raf = window.requestAnimationFrame(frame);

    const onChange = () => {
      if (motion.matches) lenis.stop();
      else lenis.start();
    };
    motion.addEventListener("change", onChange);

    return () => {
      motion.removeEventListener("change", onChange);
      window.cancelAnimationFrame(raf);
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      lenis.destroy();
    };
  }, []);

  return null;
}
