"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInquiry } from "@/components/InquiryProvider";

gsap.registerPlugin(ScrollTrigger);

/** Cropped sunset pan from Mike's clip. 193 frames, 24fps, watermarks removed. */
const PAN_COUNT = 193;
const panHi = (i: number) => `/images/hero-pan/hi/frame-${String(i + 1).padStart(3, "0")}.webp`;
const panLo = (i: number) => `/images/hero-pan/lo/frame-${String(i + 1).padStart(3, "0")}.webp`;
/** One suite still, cropped left of the baked right-edge panel. */
const SUITE_SRC = "/images/hero-pan/suite.webp";

/**
 * Pin progress on the 900vh stage (~800vh of scroll).
 * 0–PAN_END: scrub the pan from frame 0.
 * PAN_END–PUSH_END: hold the last pan frame and scale 1 → 3.5 toward a balcony.
 * Last 20% of that push dissolves into the suite (1.15 → 1).
 * PUSH_END–1: hold the full-bleed suite until the pin releases.
 */
const PAN_END = 0.56;
const PUSH_END = 0.84;
const FOCUS_X = 0.5;
const FOCUS_Y = 0.3;
const ZOOM_MAX = 3.5;

const CHAPTERS = [
  {
    eyebrow: "Madeira Beach",
    title: "Arrive on the Gulf",
    body: "One mile from John's Pass — 161 Resort Residences and 10 Private Penthouse Residences at Autograph Collection.",
  },
  {
    eyebrow: "Inside",
    title: "Step into your suite",
    body: "The journey ends where ownership feels like home — refined Residences ready for coastal living.",
  },
] as const;

type Camera = {
  frame: number;
  zoom: number;
  dissolve: number;
  suiteScale: number;
};

type TextState = { chapter: number; opacity: number; y: number };

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeInOut(t: number) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Camera moves on the first tick. Slope at progress 0 is ~1.15 / PAN_END,
 * so ~100px of an 800vh pin advances several pan frames.
 */
function cameraFromProgress(progress: number): Camera {
  const p = clamp01(progress);
  if (p <= PAN_END) {
    const t = p / PAN_END;
    const eased = 1 - Math.pow(1 - t, 1.15);
    return {
      frame: Math.round(eased * (PAN_COUNT - 1)),
      zoom: 1,
      dissolve: 0,
      suiteScale: 1.15,
    };
  }
  if (p <= PUSH_END) {
    const t = (p - PAN_END) / (PUSH_END - PAN_END);
    const dissolve = t <= 0.8 ? 0 : (t - 0.8) / 0.2;
    return {
      frame: PAN_COUNT - 1,
      zoom: lerp(1, ZOOM_MAX, easeInOut(t)),
      dissolve,
      suiteScale: lerp(1.15, 1, 1 - Math.pow(1 - dissolve, 2)),
    };
  }
  return { frame: PAN_COUNT - 1, zoom: ZOOM_MAX, dissolve: 1, suiteScale: 1 };
}

/** Arrive through the pan. Suite copy only after the suite is full-bleed. */
function textFromProgress(progress: number): TextState {
  const p = clamp01(progress);
  if (p < PAN_END) {
    const t = p / PAN_END;
    if (t < 0.92) return { chapter: 0, opacity: 1, y: 0 };
    const u = (t - 0.92) / 0.08;
    return { chapter: 0, opacity: 1 - u, y: lerp(0, -8, u) };
  }
  if (p < PUSH_END) return { chapter: 1, opacity: 0, y: 16 };
  const local = (p - PUSH_END) / (1 - PUSH_END);
  if (local < 0.14) {
    const u = local / 0.14;
    return { chapter: 1, opacity: u, y: lerp(16, 0, u) };
  }
  return { chapter: 1, opacity: 1, y: 0 };
}

function coverRect(sourceWidth: number, sourceHeight: number, width: number, height: number) {
  const imageRatio = sourceWidth / sourceHeight;
  const canvasRatio = width / height;
  if (imageRatio > canvasRatio) {
    const drawHeight = height;
    const drawWidth = height * imageRatio;
    return { drawWidth, drawHeight, dx: (width - drawWidth) / 2, dy: 0 };
  }
  const drawWidth = width;
  const drawHeight = width / imageRatio;
  return { drawWidth, drawHeight, dx: 0, dy: (height - drawHeight) / 2 };
}

/** Cover-fit, then scale toward the balcony so that point eases to canvas center. */
function drawPan(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource & { naturalWidth: number; naturalHeight: number },
  width: number,
  height: number,
  zoom: number,
) {
  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;
  if (!sourceWidth || !sourceHeight) return;
  const { drawWidth, drawHeight, dx, dy } = coverRect(sourceWidth, sourceHeight, width, height);
  const pull = clamp01((zoom - 1) / (ZOOM_MAX - 1));
  const focusX = lerp(dx + drawWidth * FOCUS_X, width / 2, pull);
  const focusY = lerp(dy + drawHeight * FOCUS_Y, height / 2, pull);
  const zw = drawWidth * zoom;
  const zh = drawHeight * zoom;
  ctx.drawImage(image, focusX - zw * FOCUS_X, focusY - zh * FOCUS_Y, zw, zh);
}

function drawSuite(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource & { naturalWidth: number; naturalHeight: number },
  width: number,
  height: number,
  scale: number,
) {
  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;
  if (!sourceWidth || !sourceHeight) return;
  const { drawWidth, drawHeight, dx, dy } = coverRect(sourceWidth, sourceHeight, width, height);
  const zw = drawWidth * scale;
  const zh = drawHeight * scale;
  const cx = dx + drawWidth / 2;
  const cy = dy + drawHeight / 2;
  ctx.drawImage(image, cx - zw / 2, cy - zh / 2, zw, zh);
}

export function HeroCanvas() {
  const { openInquiry } = useInquiry();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrub, setScrub] = useState(false);
  const [framesReady, setFramesReady] = useState(false);
  const [textOpacity, setTextOpacity] = useState(0);
  const [textY, setTextY] = useState(0);
  const [displayChapter, setDisplayChapter] = useState(0);
  const displayChapterRef = useRef(0);
  const textOpacityRef = useRef(0);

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
    const hi: (HTMLImageElement | null)[] = Array.from({ length: PAN_COUNT }, () => null);
    const lo: (HTMLImageElement | null)[] = Array.from({ length: PAN_COUNT }, () => null);
    let suite: HTMLImageElement | null = null;
    let cancelled = false;
    let lastPaint = "";

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvasEl.clientWidth;
      const h = canvasEl.clientHeight;
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
      const ctx = canvasEl.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastPaint = "";
    }

    function nearest(arr: (HTMLImageElement | null)[], index: number) {
      if (arr[index]?.naturalWidth) return arr[index];
      for (let d = 1; d < arr.length; d += 1) {
        if (arr[index - d]?.naturalWidth) return arr[index - d];
        if (arr[index + d]?.naturalWidth) return arr[index + d];
      }
      return null;
    }

    function paint(camera: Camera) {
      const ctx = canvasEl.getContext("2d");
      if (!ctx) return;
      const signature = `${camera.frame}|${camera.zoom.toFixed(3)}|${camera.dissolve.toFixed(3)}|${camera.suiteScale.toFixed(3)}|${canvasEl.width}`;
      if (signature === lastPaint) return;
      const w = canvasEl.clientWidth;
      const h = canvasEl.clientHeight;
      const frame = Math.min(PAN_COUNT - 1, Math.max(0, camera.frame));
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0c1218";
      ctx.fillRect(0, 0, w, h);
      if (camera.dissolve < 1) {
        const pan = nearest(hi, frame) || nearest(lo, frame);
        if (pan) drawPan(ctx, pan, w, h, camera.zoom);
      }
      if (camera.dissolve > 0 && suite?.naturalWidth) {
        ctx.globalAlpha = camera.dissolve;
        drawSuite(ctx, suite, w, h, camera.suiteScale);
        ctx.globalAlpha = 1;
      }
      lastPaint = signature;
    }

    function applyText(progress: number) {
      const text = textFromProgress(progress);
      if (text.opacity < 0.05 || textOpacityRef.current < 0.05) {
        if (displayChapterRef.current !== text.chapter) {
          displayChapterRef.current = text.chapter;
          setDisplayChapter(text.chapter);
        }
      }
      textOpacityRef.current = text.opacity;
      setTextOpacity(text.opacity);
      setTextY(text.y);
    }

    function loadInto(src: string, index: number, into: (HTMLImageElement | null)[]) {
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

    function loadSuite() {
      return new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          suite = img;
          resolve();
        };
        img.onerror = () => resolve();
        img.src = SUITE_SRC;
      });
    }

    resize();
    window.addEventListener("resize", resize);
    document.documentElement.dataset.heroProgress = "0";

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: pin,
        pinType: "fixed",
        scrub: 1.2,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          paint(cameraFromProgress(self.progress));
          applyText(self.progress);
          document.documentElement.dataset.heroProgress = self.progress.toFixed(3);
          if (self.progress > 0.9) document.documentElement.dataset.heroExit = "1";
          else delete document.documentElement.dataset.heroExit;
        },
      });
    }, section);

    (async () => {
      const seed = Array.from({ length: 12 }, (_, i) => i);
      await Promise.all([
        ...seed.map((i) => loadInto(panLo(i), i, lo)),
        loadSuite(),
      ]);
      if (cancelled) return;
      resize();
      paint(cameraFromProgress(0));
      applyText(0);
      setFramesReady(true);
      ScrollTrigger.refresh();

      await Promise.all(Array.from({ length: PAN_COUNT }, (_, i) => loadInto(panLo(i), i, lo)));
      if (cancelled) return;
      lastPaint = "";
      paint(cameraFromProgress(Number(document.documentElement.dataset.heroProgress || 0)));

      await Promise.all(Array.from({ length: PAN_COUNT }, (_, i) => loadInto(panHi(i), i, hi)));
      if (cancelled) return;
      lastPaint = "";
      paint(cameraFromProgress(Number(document.documentElement.dataset.heroProgress || 0)));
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

  const active = CHAPTERS[displayChapter] ?? CHAPTERS[0];
  const showCopy = textOpacity > 0.02;
  const suiteCopyOn = displayChapter === 1 && textOpacity > 0.55;

  return (
    <section ref={sectionRef} id="intro" className="hero-v2-stage relative bg-bathysmal">
      <div
        ref={pinRef}
        className="hero-v2-pin relative min-h-[100svh] min-h-[100dvh] h-[100dvh] overflow-hidden bg-bathysmal"
      >
        <Image
          src="/images/hero-poster.webp"
          alt="Golden-hour Gulf-side view of The Beachmaker at sunset"
          fill
          priority
          sizes="100vw"
          className={`object-cover object-[42%_35%] transition-opacity duration-500 ${scrub && framesReady ? "opacity-0" : "opacity-100"}`}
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
              className="max-w-2xl will-change-transform"
              style={{
                opacity: textOpacity,
                transform: `translate3d(0, ${textY}px, 0)`,
                pointerEvents: showCopy ? "auto" : "none",
                WebkitFontSmoothing: "antialiased",
                MozOsxFontSmoothing: "grayscale",
                textRendering: "geometricPrecision",
              }}
              aria-hidden={!showCopy}
            >
              <p className="text-[12px] font-medium uppercase tracking-[0.28em] text-ivory/90">
                {active.eyebrow}
              </p>
              <h1
                className="mt-3 font-serif text-4xl font-bold leading-[1.02] text-ivory md:text-6xl lg:text-7xl"
                style={{
                  textShadow: "none",
                  WebkitTextStroke: "0",
                  fontSynthesis: "none",
                  paintOrder: "fill",
                }}
              >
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

          <div
            className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4"
            style={
              scrub
                ? { opacity: suiteCopyOn ? Math.max(textOpacity, 0.85) : textOpacity }
                : undefined
            }
          >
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
