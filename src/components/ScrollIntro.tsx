"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInquiry } from "@/components/InquiryProvider";

const STAGE1 = Array.from({ length: 28 }, (_, index) => framePath(index + 1));
const STAGE2 = Array.from({ length: 24 }, (_, index) => framePath(index + 29));
const STAGE3 = Array.from({ length: 8 }, (_, index) => `/scroll-frames/beach-zoom-${String(index + 1).padStart(3, "0")}.webp`);
const FRAMES = [...STAGE1, ...STAGE2, ...STAGE3];

function framePath(index: number) {
  return `/scroll-frames/frame-${String(index).padStart(3, "0")}.webp`;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  width: number,
  height: number,
  alpha = 1,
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
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, dx, dy, drawWidth, drawHeight);
  ctx.globalAlpha = 1;
}

export function ScrollIntro() {
  const { openInquiry } = useInquiry();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrub, setScrub] = useState(false);
  const [stage, setStage] = useState(1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px)");
    const update = () => setScrub(desktop.matches && !motion.matches);
    const frame = window.requestAnimationFrame(update);
    motion.addEventListener("change", update);
    desktop.addEventListener("change", update);
    return () => {
      window.cancelAnimationFrame(frame);
      motion.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!scrub) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const canvasEl = canvas;
    const sectionEl = section;

    const images: (HTMLImageElement | null)[] = FRAMES.map(() => null);
    let cancelled = false;
    let raf = 0;
    let current = 0;
    let target = 0;
    let loadedStarted = false;

    function nearest(index: number) {
      if (images[index]?.naturalWidth) return images[index];
      for (let distance = 1; distance < images.length; distance += 1) {
        const before = images[index - distance];
        const after = images[index + distance];
        if (before?.naturalWidth) return before;
        if (after?.naturalWidth) return after;
      }
      return null;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvasEl.clientWidth;
      const height = canvasEl.clientHeight;
      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
      const ctx = canvasEl.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function readTarget() {
      const rect = sectionEl.getBoundingClientRect();
      const scrollable = sectionEl.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return 0;
      const raw = (-rect.top) / scrollable;
      return Math.min(1, Math.max(0, raw));
    }

    function paint() {
      const ctx = canvasEl.getContext("2d");
      if (!ctx) return;
      const width = canvasEl.clientWidth;
      const height = canvasEl.clientHeight;
      const maxIndex = FRAMES.length - 1;
      const pos = current * maxIndex;
      const index = Math.min(maxIndex, Math.floor(pos));
      const frac = pos - index;

      ctx.clearRect(0, 0, width, height);

      const stage1End = 27;
      const stage2Start = 28;
      const stage2End = 51;
      const stage3Start = 52;

      if (pos >= 25 && pos <= 28) {
        const from = nearest(stage1End);
        const to = nearest(stage2Start);
        const alpha = Math.min(1, Math.max(0, (pos - 25) / 3));
        if (from) drawCover(ctx, from, width, height, 1);
        if (to) drawCover(ctx, to, width, height, alpha);
      } else if (pos >= 49 && pos <= 52) {
        const from = nearest(stage2End);
        const to = nearest(stage3Start);
        const alpha = Math.min(1, Math.max(0, (pos - 49) / 3));
        if (from) drawCover(ctx, from, width, height, 1);
        if (to) drawCover(ctx, to, width, height, alpha);
      } else {
        const from = nearest(index);
        const to = nearest(Math.min(maxIndex, index + 1));
        if (from) drawCover(ctx, from, width, height, 1);
        if (to && to !== from) drawCover(ctx, to, width, height, frac);
      }

      const nextStage = pos < 26.5 ? 1 : pos < 50.5 ? 2 : 3;
      setStage((value) => (value === nextStage ? value : nextStage));
      setProgress(current);
    }

    function tick() {
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.0004) current = target;
      paint();
      raf = window.requestAnimationFrame(tick);
    }

    function onScroll() {
      target = readTarget();
    }

    function loadFrame(index: number) {
      return new Promise<void>((resolve) => {
        const image = new window.Image();
        image.decoding = "async";
        image.onload = () => {
          images[index] = image;
          resolve();
        };
        image.onerror = () => resolve();
        image.src = FRAMES[index];
      });
    }

    async function preload() {
      if (loadedStarted) return;
      loadedStarted = true;
      await loadFrame(0);
      const queue = FRAMES.map((_, index) => index).filter((index) => index !== 0);
      const workers = Array.from({ length: 4 }, async () => {
        while (queue.length && !cancelled) {
          const next = queue.shift();
          if (next === undefined) return;
          await loadFrame(next);
        }
      });
      await Promise.all(workers);
    }

    resize();
    target = readTarget();
    current = target;
    raf = window.requestAnimationFrame(tick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);

    const start = () => {
      if (!cancelled) void preload();
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 900 })
      : window.setTimeout(start, 250);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      if (window.cancelIdleCallback && typeof idle === "number") {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle);
      }
    };
  }, [scrub]);

  function skipIntro() {
    const next = document.getElementById("after-intro");
    next?.scrollIntoView({ behavior: "smooth", block: "start" });
    next?.focus();
  }

  const captions = [
    "Golden-hour arrival from the Gulf",
    "A suite opening toward the balcony",
    "Sunset on the Madeira Beach shore",
  ];

  return (
    <section ref={sectionRef} id="intro" className="intro-stage relative bg-bathysmal">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Image
          src="/images/hero-poster.webp"
          alt="Golden-hour aerial of The Beachmaker resort from the Gulf side at sunset, with pool terrace, cabanas and palm-lined grounds"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {scrub ? (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-bathysmal/75 via-bathysmal/20 to-bathysmal/35" />

        <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-16 pt-28 md:px-12 md:pb-20">
          <p className="text-[11px] uppercase tracking-[0.28em] text-roseate">
            Madeira Beach, Florida
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-white md:text-6xl">
            The Beachmaker
            <span className="mt-2 block font-serif text-2xl italic text-roseate md:text-3xl">
              Autograph Collection Residences
            </span>
          </h1>
          <p className="mt-4 font-serif text-lg italic text-white/90 md:text-xl">
            The glamour of your everyday
          </p>
          <p className="mt-4 max-w-xl text-sm leading-6 text-white/80 md:text-base">
            161 exclusive residences and 10 Level 8 private homes.
            <span className="mt-1 block">One mile from John&apos;s Pass.</span>
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => openInquiry()}
              className="bg-linen px-6 py-3 text-xs uppercase tracking-[0.2em] text-bathysmal hover:bg-white"
            >
              Inquire Now
            </button>
            {scrub ? (
              <button
                type="button"
                onClick={skipIntro}
                className="text-xs uppercase tracking-[0.18em] text-white/80 underline-offset-4 hover:text-white hover:underline"
              >
                Skip intro
              </button>
            ) : null}
          </div>
          {scrub ? (
            <p className="mt-8 text-[11px] uppercase tracking-[0.2em] text-white/70" aria-live="polite">
              {captions[stage - 1]}
            </p>
          ) : null}
        </div>

        {scrub ? (
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/20">
            <div className="h-px bg-roseate" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
