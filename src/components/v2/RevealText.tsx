"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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
      scrollTrigger: {
        trigger: el,
        start: "top 85%",
        once,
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
    <span className={`block overflow-hidden ${className}`}>
      <span data-reveal-line className="block will-change-transform">
        {children}
      </span>
    </span>
  );
}
