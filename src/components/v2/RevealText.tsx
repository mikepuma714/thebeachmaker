"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { touchScrollTriggerVars } from "@/lib/scroll-root";

gsap.registerPlugin(ScrollTrigger);

type RevealTextProps = {
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  children: ReactNode;
  delay?: number;
  once?: boolean;
};

/** La Vida-style masked line reveal — once on enter, then still. Screen-reader friendly. */
export function RevealText({
  as: Tag = "div",
  className = "",
  children,
  delay = 0,
  once = true,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lines = el.querySelectorAll<HTMLElement>("[data-reveal-line]");
    if (!lines.length) return;

    gsap.set(lines, { yPercent: 110 });
    const tween = gsap.to(lines, {
      yPercent: 0,
      duration: 0.7,
      ease: "power3.out",
      stagger: 0.08,
      delay,
      // Clear residual transform so italic descenders never sit under a mid-scroll matrix
      onComplete: () => {
        gsap.set(lines, { clearProps: "transform" });
      },
      scrollTrigger: {
        trigger: el,
        start: "top 85%",
        once,
        ...touchScrollTriggerVars(),
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, once]);

  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

export function RevealLine({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    // No overflow mask; padded inline-block so italic descenders (g, y) never clip
    <span className={`block ${className}`}>
      <span data-reveal-line className="inline-block py-[0.2em] leading-[1.4] will-change-transform">
        {children}
      </span>
    </span>
  );
}
