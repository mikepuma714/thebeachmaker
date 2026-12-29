"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInquiry } from "@/components/InquiryProvider";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 220;
const HI = (i: number) => `/images/hero-frames/hi/frame-${String(i + 1).padStart(3, "0")}.webp`;
const LO = (i: number) => `/images/hero-frames/lo/frame-${String(i + 1).padStart(3, "0")}.webp`;

const CHAPTERS = [
  {
    range: [0, 0.32] as const,
    eyebrow: "Madeira Beach",
    title: "Arrive on the Gulf",
    body: "One mile from John's Pass — 161 Resort Residences and 10 Private Penthouse Residences at Autograph Collection.",
  },
  {
    range: [0.32, 0.68] as const,
    eyebrow: "Ownership",
    title: "You own your Residence",
    body: "Deeded Gulf Coast ownership with 90 personal-use days on Resort Residences — hotel-managed outside your stays.",
  },
  {
    range: [0.68, 1] as const,
    eyebrow: "Inside",
    title: "Step into your suite",
    body: "The journey ends where ownership feels like home — refined Residences ready for coastal living.",
  },
] as const;

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  width: number,
  height: number,
) {
  const sourceWidth = "naturalWidth" in image ? Number(image.naturalWidth) : width;
  const sourceHeight = "naturalHeight" in image ? Number(image.naturalHeight) : height;
  if (!sourceWidth || !sourceHeight) return;
  const imageRatio = sourceWidth / sourceHeight;
  const canvasRatio = width / height;
  let drawWidth = width;
  let drawHeight = height;
  let dx = 0;
  let dy = 0;
  if (imageRatio > canvasRatio) {
    drawHeight = height;
    drawWidth = height * imageRatio;
    dx = (width - drawWidth) / 2;
  } else {
    drawWidth = width;
    drawHeight = width / imageRatio;
    dy = (height - drawHeight) / 2;
  }
  ctx.drawImage(image, dx, dy, drawWidth, drawHeight);
}

export function HeroCanvas() {
  const { openInquiry } = useInquiry();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exitRef = useRef<HTMLDivElement>(null);
  const [scrub, setScrub] = useState(false);
  const [framesReady, setFramesReady] = useState(false);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    const fine = window.matchMedia("(pointer: fine)");
    const update = () => setScrub(desktop.matches && fine.matches && !motion.matches);
    update();
    motion.addEventListener("change", update);
    desktop.addEventListener("change", update);
    fine.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
      fine.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!scrub) {
      setFramesReady(false);
      return;
    }
    const section = sectionRef.current;
    const pin = pinRef.current;
    const canvas = canvasRef.current;
    const exit = exitRef.current;
    if (!section || !pin || !canvas) return;

    const canvasEl = canvas;
    const hi: (HTMLImageElement | null)[] = Array.from({ length: FRAME_COUNT }, () => null);
    const lo: (HTMLImageElement | null)[] = Array.from({ length: FRAME_COUNT }, () => null);
    let cancelled = false;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvasEl.clientWidth;
      const h = canvasEl.clientHeight;
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
      const ctx = canvasEl.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function nearest(arr: (HTMLImageElement | null)[], index: number) {
      if (arr[index]?.naturalWidth) return arr[index];
      for (let d = 1; d < arr.length; d += 1) {
        if (arr[index - d]?.naturalWidth) return arr[index - d];
        if (arr[index + d]?.naturalWidth) return arr[index + d];
      }
      return null;
    }

    function paint(progress: number) {
      const ctx = canvasEl.getContext("2d");
      if (!ctx) return;
      const w = canvasEl.clientWidth;
      const h = canvasEl.clientHeight;
      // Frame scrub uses first 92% of pin; last 8% is exit wipe
      const frameProgress = Math.min(1, progress / 0.92);
      const max = FRAME_COUNT - 1;
      const exact = frameProgress * max;
      const i0 = Math.min(max, Math.floor(exact));
      const i1 = Math.min(max, i0 + 1);
      const t = exact - i0;
      ctx.clearRect(0, 0, w, h);
      const a = nearest(hi, i0) || nearest(lo, i0);
      const b = nearest(hi, i1) || nearest(lo, i1);
      if (a) drawCover(ctx, a, w, h);
      if (b && b !== a && t > 0) {
        ctx.globalAlpha = t;
        drawCover(ctx, b, w, h);
        ctx.globalAlpha = 1;
      }
    }

    function load(src: string, index: number, into: (HTMLImageElement | null)[]) {
      return new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          into[index] = img;
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });
    }

    resize();
    window.addEventListener("resize", resize);

    if (exit) {
      gsap.set(exit, { clipPath: "inset(100% 0 0 0)" });
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: pin,
        scrub: 0.35,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          paint(self.progress);
          const frameProgress = Math.min(1, self.progress / 0.92);
          const idx = CHAPTERS.findIndex(
            (c) => frameProgress >= c.range[0] && frameProgress < c.range[1],
          );
          setChapter(idx === -1 ? CHAPTERS.length - 1 : idx);

          // La Vida-style clip-path exit: linen sweeps up over the final beat
          if (exit) {
            const exitT = Math.max(0, (self.progress - 0.88) / 0.12);
            const pct = (1 - exitT) * 100;
            gsap.set(exit, { clipPath: `inset(${pct}% 0 0 0)` });
          }
        },
      });
    }, section);

    (async () => {
      const seed = Array.from({ length: FRAME_COUNT }, (_, i) => i).filter((i) => i % 4 === 0);
      await Promise.all(seed.map((i) => load(LO(i), i, lo)));
      if (cancelled) return;
      paint(0);
      setFramesReady(true);
      await Promise.all(Array.from({ length: FRAME_COUNT }, (_, i) => load(LO(i), i, lo)));
      if (cancelled) return;
      await Promise.all(Array.from({ length: FRAME_COUNT }, (_, i) => load(HI(i), i, hi)));
    })();

    return () => {
      cancelled = true;
      window.removeEventListener("resize", resize);
      ctx.revert();
      setFramesReady(false);
    };
  }, [scrub]);

  function skipIntro() {
    const section = sectionRef.current;
    if (!section) return;
    const targetTop = section.offsetTop + section.offsetHeight + 8;
    const lenis = window.__beachmakerLenis;
    if (lenis) lenis.scrollTo(targetTop, { immediate: true });
    else window.scrollTo({ top: targetTop, behavior: "auto" });
    document.getElementById("after-intro")?.focus({ preventScroll: true });
  }

  const active = CHAPTERS[chapter] ?? CHAPTERS[0];

  return (
    <section ref={sectionRef} id="intro" className="hero-v2-stage relative bg-bathysmal">
      <div
        ref={pinRef}
        className="hero-v2-pin relative min-h-[100svh] min-h-[100dvh] h-[100dvh] overflow-hidden"
      >
        <Image
          src="/images/hero-poster.webp"
          alt="Golden-hour Gulf-side view of The Beachmaker at sunset"
          fill
          priority
          sizes="100vw"
          className={`object-cover transition-opacity duration-500 ${scrub && framesReady ? "opacity-0" : "opacity-100"}`}
        />
        {scrub ? (
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${framesReady ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bathysmal/80 via-bathysmal/25 to-bathysmal/35" />

        <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-28 md:px-12 md:pb-20">
          {scrub ? (
            <div key={chapter} className="max-w-2xl animate-[fadeUp_0.55s_ease-out]">
              <p className="text-[12px] font-medium uppercase tracking-[0.28em] text-ivory/90">
                {active.eyebrow}
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-[1.02] text-ivory md:text-6xl lg:text-7xl">
                {active.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-ivory/90 md:text-lg md:leading-8">
                {active.body}
              </p>
            </div>
          ) : (
            <div className="max-w-2xl">
              <p className="text-[12px] font-medium uppercase tracking-[0.28em] text-ivory/90">
                Madeira Beach
              </p>
              <h1 className="mt-3 font-serif text-[2.55rem] leading-[0.98] text-ivory sm:text-5xl md:text-7xl">
                The Beachmaker
              </h1>
              <p className="mt-3 font-serif text-xl italic text-ivory/95 sm:text-2xl md:text-3xl">
                Autograph Collection Residences
              </p>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-ivory/90 sm:text-base md:text-lg md:leading-8">
                161 Resort Residences with 90 personal-use days, plus 10 Private Penthouse Residences —
                deeded Gulf Coast ownership with Autograph Collection hotel management outside your stays.
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => openInquiry()}
              data-hero-inquire
              className="cta-gold min-h-11 px-7 py-3.5 text-xs uppercase tracking-[0.2em]"
            >
              Inquire Now
            </button>
            {scrub ? (
              <button
                type="button"
                onClick={skipIntro}
                className="text-xs uppercase tracking-[0.18em] text-ivory/80 underline-offset-4 hover:text-ivory hover:underline"
              >
                Skip intro
              </button>
            ) : (
              <a
                href="#residences"
                className="text-xs uppercase tracking-[0.18em] text-ivory/85 underline-offset-4 hover:underline"
              >
                View Residences
              </a>
            )}
          </div>

          {scrub ? (
            <nav aria-label="Hero chapters" className="mt-8 flex gap-2">
              {CHAPTERS.map((c, i) => (
                <button
                  key={c.title}
                  type="button"
                  aria-current={i === chapter}
                  className={`h-1.5 w-8 rounded-full transition ${i === chapter ? "bg-ivory" : "bg-ivory/30"}`}
                  onClick={() => {
                    const section = sectionRef.current;
                    if (!section) return;
                    const start = section.offsetTop;
                    const span = section.offsetHeight - window.innerHeight;
                    const mid = (c.range[0] + c.range[1]) / 2;
                    const top = start + span * mid * 0.92;
                    const lenis = window.__beachmakerLenis;
                    if (lenis) lenis.scrollTo(top, { duration: 1 });
                    else window.scrollTo({ top, behavior: "smooth" });
                  }}
                />
              ))}
            </nav>
          ) : null}
        </div>

        {/* Clip-path exit sweep into next linen world */}
        <div
          ref={exitRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 hidden bg-linen lg:block"
          style={{ clipPath: "inset(100% 0 0 0)" }}
        />
      </div>
    </section>
  );
}
