"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInquiry } from "@/components/InquiryProvider";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 210;
const HI = (i: number) => `/images/hero-frames/hi/frame-${String(i + 1).padStart(3, "0")}.webp`;
const LO = (i: number) => `/images/hero-frames/lo/frame-${String(i + 1).padStart(3, "0")}.webp`;

/**
 * Frame ranges (0-indexed):
 * 0–69   exterior arrival
 * 70–139 porte-cochère / lobby
 * 140–174 lobby→suite push (no suite copy yet)
 * 175–209 clear guest suite
 */
const CHAPTERS = [
  {
    // scroll progress span for this chapter beat
    scroll: [0, 0.34] as const,
    // within chapter: scrub frames, then hold text, then fade out
    frameStart: 0,
    frameEnd: 69,
    suiteOnly: false,
    eyebrow: "Madeira Beach",
    title: "Arrive on the Gulf",
    body: "One mile from John's Pass — 161 Resort Residences and 10 Private Penthouse Residences at Autograph Collection.",
  },
  {
    scroll: [0.34, 0.64] as const,
    frameStart: 70,
    frameEnd: 139,
    suiteOnly: false,
    eyebrow: "Ownership",
    title: "You own your Residence",
    body: "Deeded Gulf Coast ownership with 90 personal-use days on Resort Residences — hotel-managed outside your stays.",
  },
  {
    scroll: [0.64, 1] as const,
    frameStart: 175,
    frameEnd: FRAME_COUNT - 1,
    // bridge frames 140–174 scrub with no text
    bridgeStart: 140,
    suiteOnly: true,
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

/** Map global scroll progress → frame index with chapter holds (frames pause while text holds). */
function frameFromProgress(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  for (const chapter of CHAPTERS) {
    const [s0, s1] = chapter.scroll;
    if (p > s1) continue;
    if (p < s0) break;
    const local = (p - s0) / (s1 - s0);
    // 0–0.28 scrub in, 0.28–0.72 hold, 0.72–1 advance slightly / bridge
    if ("bridgeStart" in chapter && chapter.bridgeStart != null) {
      // Chapter 3: first scrub bridge (no suite yet), then suite frames, then hold
      if (local < 0.22) {
        const t = local / 0.22;
        const bridgeEnd = chapter.frameStart - 1;
        return Math.round(chapter.bridgeStart + t * (bridgeEnd - chapter.bridgeStart));
      }
      if (local < 0.38) {
        const t = (local - 0.22) / 0.16;
        return Math.round(chapter.frameStart + t * (chapter.frameEnd - chapter.frameStart) * 0.55);
      }
      // hold near end of suite sequence
      return Math.round(chapter.frameStart + (chapter.frameEnd - chapter.frameStart) * 0.55);
    }
    if (local < 0.28) {
      const t = local / 0.28;
      return Math.round(chapter.frameStart + t * (chapter.frameEnd - chapter.frameStart));
    }
    // hold on final frame of chapter scrub
    return chapter.frameEnd;
  }
  return FRAME_COUNT - 1;
}

type TextState = { chapter: number; opacity: number };

function textFromProgress(progress: number): TextState {
  const p = Math.min(1, Math.max(0, progress));
  for (let i = 0; i < CHAPTERS.length; i += 1) {
    const chapter = CHAPTERS[i];
    const [s0, s1] = chapter.scroll;
    if (p < s0 || p > s1) continue;
    const local = (p - s0) / (s1 - s0);

    if (chapter.suiteOnly) {
      // No text during bridge; fade in only once suite frames are showing
      if (local < 0.28) return { chapter: i, opacity: 0 };
      if (local < 0.38) return { chapter: i, opacity: (local - 0.28) / 0.1 };
      if (local < 0.78) return { chapter: i, opacity: 1 };
      if (local < 0.92) return { chapter: i, opacity: 1 - (local - 0.78) / 0.14 };
      return { chapter: i, opacity: 0 };
    }

    // Standard: fade in → hold (~50% of chapter) → fade out. Never overlap.
    if (local < 0.08) return { chapter: i, opacity: local / 0.08 };
    if (local < 0.72) return { chapter: i, opacity: 1 };
    if (local < 0.88) return { chapter: i, opacity: 1 - (local - 0.72) / 0.16 };
    return { chapter: i, opacity: 0 };
  }
  return { chapter: 0, opacity: 0 };
}

export function HeroCanvas() {
  const { openInquiry } = useInquiry();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [scrub, setScrub] = useState(false);
  const [framesReady, setFramesReady] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [textOpacity, setTextOpacity] = useState(1);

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
    if (!section || !pin || !canvas) return;

    const canvasEl = canvas;
    const hi: (HTMLImageElement | null)[] = Array.from({ length: FRAME_COUNT }, () => null);
    const lo: (HTMLImageElement | null)[] = Array.from({ length: FRAME_COUNT }, () => null);
    let cancelled = false;
    let lastFrame = -1;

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

    function paintFrame(index: number) {
      const ctx = canvasEl.getContext("2d");
      if (!ctx) return;
      const w = canvasEl.clientWidth;
      const h = canvasEl.clientHeight;
      const i0 = Math.min(FRAME_COUNT - 1, Math.max(0, index));
      ctx.clearRect(0, 0, w, h);
      const a = nearest(hi, i0) || nearest(lo, i0);
      if (a) drawCover(ctx, a, w, h);
      lastFrame = i0;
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

    // Signal header: leave light mode before pin ends so header stays legible
    document.documentElement.dataset.heroProgress = "0";

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: pin,
        scrub: 0.4,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const frame = frameFromProgress(self.progress);
          if (frame !== lastFrame) paintFrame(frame);
          const text = textFromProgress(self.progress);
          setChapter(text.chapter);
          setTextOpacity(text.opacity);
          document.documentElement.dataset.heroProgress = self.progress.toFixed(3);
          // Force solid header for last beat so ivory-on-linen never happens
          if (self.progress > 0.9) {
            document.documentElement.dataset.heroExit = "1";
          } else {
            delete document.documentElement.dataset.heroExit;
          }
        },
      });
    }, section);

    (async () => {
      const seed = Array.from({ length: FRAME_COUNT }, (_, i) => i).filter((i) => i % 4 === 0);
      await Promise.all(seed.map((i) => load(LO(i), i, lo)));
      if (cancelled) return;
      paintFrame(0);
      setFramesReady(true);
      await Promise.all(Array.from({ length: FRAME_COUNT }, (_, i) => load(LO(i), i, lo)));
      if (cancelled) return;
      await Promise.all(Array.from({ length: FRAME_COUNT }, (_, i) => load(HI(i), i, hi)));
    })();

    return () => {
      cancelled = true;
      window.removeEventListener("resize", resize);
      delete document.documentElement.dataset.heroProgress;
      delete document.documentElement.dataset.heroExit;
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
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bathysmal/75 via-bathysmal/20 to-bathysmal/30" />

        <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-28 md:px-12 md:pb-20">
          {scrub ? (
            <div
              ref={textRef}
              className="max-w-2xl transition-opacity duration-150"
              style={{ opacity: textOpacity, pointerEvents: textOpacity < 0.05 ? "none" : "auto" }}
              aria-hidden={textOpacity < 0.05}
            >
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
        </div>
      </div>
    </section>
  );
}
