"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInquiry } from "@/components/InquiryProvider";

gsap.registerPlugin(ScrollTrigger);

/** Mike's sunset pan, edges cropped so the AI / Kling / Genesis marks are gone. */
const PAN_COUNT = 193;
const panHi = (i: number) => `/images/hero-pan/hi/frame-${String(i + 1).padStart(3, "0")}.webp`;
const panLo = (i: number) => `/images/hero-pan/lo/frame-${String(i + 1).padStart(3, "0")}.webp`;

/**
 * Room clip from the first balcony frame after the hard cut (source frame 22)
 * through the bedroom. Same edge crop, scaled back to 1920×1080.
 */
const ROOM_COUNT = 172;
const roomHi = (i: number) => `/images/hero-room/hi/frame-${String(i + 1).padStart(3, "0")}.webp`;
const roomLo = (i: number) => `/images/hero-room/lo/frame-${String(i + 1).padStart(3, "0")}.webp`;

/** Crossfade the last pan frame into the first balcony frame. */
const DISSOLVE_FRAMES = 7;
/** Room index of source frame 108 (~4.5s): the bedroom is on screen. */
const BEDROOM_INDEX = 86;

/**
 * Pin progress on the 900vh stage.
 * 0–PAN_END scrubs every pan frame from the first tick.
 * Then a 7-frame dissolve into the balcony, then the move into the bedroom.
 * ROOM_END–1 holds the last bedroom frame until the pin releases.
 */
const PAN_END = 0.46;
const ROOM_END = 0.8;

const CHAPTERS = [
  {
    eyebrow: "Madeira Beach",
    title: "The Beachmaker",
    lines: ["Autograph Collection Hotel", "Marriott Branded Residences"] as const,
    body: null as string | null,
  },
  {
    eyebrow: "Inside",
    title: "Step into your suite",
    lines: null as readonly string[] | null,
    body: "The journey ends where ownership feels like home — refined Residences ready for coastal living.",
  },
] as const;

type Camera = {
  panFrame: number;
  roomFrame: number;
  mix: number;
};

type TextState = { chapter: number; opacity: number; y: number };

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Slope at progress 0 is 1.15 / PAN_END, so the first ~100px of an 800vh pin
 * advances several pan frames. No frozen opening.
 */
function cameraFromProgress(progress: number): Camera {
  const p = clamp01(progress);
  if (p <= PAN_END) {
    const t = p / PAN_END;
    const eased = 1 - Math.pow(1 - t, 1.15);
    return {
      panFrame: Math.round(eased * (PAN_COUNT - 1)),
      roomFrame: 0,
      mix: 0,
    };
  }
  if (p >= ROOM_END) {
    return { panFrame: PAN_COUNT - 1, roomFrame: ROOM_COUNT - 1, mix: 1 };
  }
  const span = DISSOLVE_FRAMES + (ROOM_COUNT - 1);
  const pos = ((p - PAN_END) / (ROOM_END - PAN_END)) * span;
  if (pos <= DISSOLVE_FRAMES) {
    return {
      panFrame: PAN_COUNT - 1,
      roomFrame: 0,
      mix: pos / DISSOLVE_FRAMES,
    };
  }
  return {
    panFrame: PAN_COUNT - 1,
    roomFrame: Math.min(ROOM_COUNT - 1, Math.round(pos - DISSOLVE_FRAMES)),
    mix: 1,
  };
}

/** Arrive through the pan. Suite copy only once the bedroom is the frame. */
function textFromProgress(progress: number): TextState {
  const p = clamp01(progress);
  const camera = cameraFromProgress(p);
  if (p < PAN_END) {
    const t = p / PAN_END;
    if (t < 0.9) return { chapter: 0, opacity: 1, y: 0 };
    const u = (t - 0.9) / 0.1;
    return { chapter: 0, opacity: 1 - u, y: lerp(0, -8, u) };
  }
  if (camera.mix < 1 || camera.roomFrame < BEDROOM_INDEX) {
    return { chapter: 1, opacity: 0, y: 16 };
  }
  const into = camera.roomFrame - BEDROOM_INDEX;
  if (into < 10) {
    const u = into / 10;
    return { chapter: 1, opacity: u, y: lerp(16, 0, u) };
  }
  return { chapter: 1, opacity: 1, y: 0 };
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource & { naturalWidth: number; naturalHeight: number },
  width: number,
  height: number,
) {
  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;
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
    const panHiFrames: (HTMLImageElement | null)[] = Array.from({ length: PAN_COUNT }, () => null);
    const panLoFrames: (HTMLImageElement | null)[] = Array.from({ length: PAN_COUNT }, () => null);
    const roomHiFrames: (HTMLImageElement | null)[] = Array.from({ length: ROOM_COUNT }, () => null);
    const roomLoFrames: (HTMLImageElement | null)[] = Array.from({ length: ROOM_COUNT }, () => null);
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
      const signature = `${camera.panFrame}|${camera.roomFrame}|${camera.mix.toFixed(3)}|${canvasEl.width}`;
      if (signature === lastPaint) return;
      const w = canvasEl.clientWidth;
      const h = canvasEl.clientHeight;
      const panIndex = Math.min(PAN_COUNT - 1, Math.max(0, camera.panFrame));
      const roomIndex = Math.min(ROOM_COUNT - 1, Math.max(0, camera.roomFrame));
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0c1218";
      ctx.fillRect(0, 0, w, h);
      if (camera.mix < 1) {
        const pan = nearest(panHiFrames, panIndex) || nearest(panLoFrames, panIndex);
        if (pan) drawCover(ctx, pan, w, h);
      }
      if (camera.mix > 0) {
        const room = nearest(roomHiFrames, roomIndex) || nearest(roomLoFrames, roomIndex);
        if (room) {
          ctx.globalAlpha = camera.mix;
          drawCover(ctx, room, w, h);
          ctx.globalAlpha = 1;
        }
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
      await Promise.all(seed.map((i) => loadInto(panLo(i), i, panLoFrames)));
      if (cancelled) return;
      resize();
      paint(cameraFromProgress(0));
      applyText(0);
      setFramesReady(true);
      ScrollTrigger.refresh();

      await Promise.all([
        ...Array.from({ length: PAN_COUNT }, (_, i) => loadInto(panLo(i), i, panLoFrames)),
        ...Array.from({ length: ROOM_COUNT }, (_, i) => loadInto(roomLo(i), i, roomLoFrames)),
      ]);
      if (cancelled) return;
      lastPaint = "";
      paint(cameraFromProgress(Number(document.documentElement.dataset.heroProgress || 0)));

      await Promise.all([
        ...Array.from({ length: PAN_COUNT }, (_, i) => loadInto(panHi(i), i, panHiFrames)),
        ...Array.from({ length: ROOM_COUNT }, (_, i) => loadInto(roomHi(i), i, roomHiFrames)),
      ]);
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
                className="mt-3 font-serif text-4xl font-medium leading-[1.02] tracking-tight text-ivory md:text-6xl lg:text-7xl"
                style={{
                  textShadow: "none",
                  WebkitTextStroke: "0",
                  fontSynthesis: "none",
                  paintOrder: "fill",
                }}
              >
                {active.title}
              </h1>
              {active.lines ? (
                <div className="mt-3 space-y-1">
                  {active.lines.map((line) => (
                    <p
                      key={line}
                      className="font-serif text-lg font-medium tracking-wide text-ivory/95 md:text-2xl"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              ) : null}
              {active.body ? (
                <p className="mt-4 max-w-xl text-base leading-7 text-ivory/90 md:text-lg md:leading-8">
                  {active.body}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="max-w-2xl">
              <p className="text-[12px] font-medium uppercase tracking-[0.28em] text-ivory/90">
                Madeira Beach
              </p>
              <h1 className="mt-3 font-serif text-[2.55rem] font-medium leading-[0.98] tracking-tight text-ivory sm:text-5xl md:text-7xl">
                The Beachmaker
              </h1>
              <div className="mt-3 space-y-1">
                <p className="font-serif text-lg font-medium tracking-wide text-ivory/95 sm:text-xl md:text-2xl">
                  Autograph Collection Hotel
                </p>
                <p className="font-serif text-lg font-medium tracking-wide text-ivory/95 sm:text-xl md:text-2xl">
                  Marriott Branded Residences
                </p>
              </div>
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
