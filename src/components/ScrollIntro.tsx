"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInquiry } from "@/components/InquiryProvider";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 52;
const FRAMES = Array.from({ length: FRAME_COUNT }, (_, i) =>
  `/images/frames/frame-${String(i + 1).padStart(3, "0")}.webp`,
);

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

export function ScrollIntro() {
  const { openInquiry } = useInquiry();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const [scrub, setScrub] = useState(false);
  const [framesReady, setFramesReady] = useState(false);

  useEffect(() => {
    // Desktop-only scrub: large screens with fine pointer. Mobile/tablet stay static.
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
    const images: (HTMLImageElement | null)[] = FRAMES.map(() => null);
    let cancelled = false;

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

    function paint(progress: number) {
      const ctx = canvasEl.getContext("2d");
      if (!ctx) return;
      const width = canvasEl.clientWidth;
      const height = canvasEl.clientHeight;
      const maxIndex = FRAMES.length - 1;
      const pos = progress * maxIndex;
      const index = Math.min(maxIndex, Math.floor(pos));
      const frac = pos - index;

      ctx.clearRect(0, 0, width, height);
      const from = nearest(index);
      const to = nearest(Math.min(maxIndex, index + 1));
      if (from) drawCover(ctx, from, width, height);
      if (to && to !== from && frac > 0) {
        ctx.globalAlpha = frac;
        drawCover(ctx, to, width, height);
        ctx.globalAlpha = 1;
      }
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
      await loadFrame(0);
      if (cancelled) return;
      resize();
      paint(0);
      setFramesReady(true);

      const queue = FRAMES.map((_, index) => index).filter((index) => index !== 0);
      const workers = Array.from({ length: 4 }, async () => {
        while (queue.length && !cancelled) {
          const next = queue.shift();
          if (next === undefined) return;
          await loadFrame(next);
        }
      });
      await Promise.all(workers);
      if (!cancelled) paint(pinTriggerRef.current?.progress ?? 0);
    }

    resize();
    window.addEventListener("resize", resize);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      const lines = copyRef.current?.querySelectorAll<HTMLElement>("[data-intro-line]");
      if (lines?.length) {
        gsap.set(lines, { yPercent: 100, force3D: true });
        gsap.to(lines, {
          yPercent: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.08,
          delay: 0.15,
          force3D: true,
        });
      }

      pinTriggerRef.current = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: pin,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          paint(self.progress);
          if (copyRef.current) {
            const fade = self.progress > 0.9 ? 1 - (self.progress - 0.9) / 0.1 : 1;
            copyRef.current.style.opacity = String(Math.max(0, fade));
          }
        },
      });
    }, section);

    void preload();

    return () => {
      cancelled = true;
      pinTriggerRef.current = null;
      ctx.revert();
      window.removeEventListener("resize", resize);
      setFramesReady(false);
    };
  }, [scrub]);

  function skipIntro() {
    const section = sectionRef.current;
    if (!section) return;
    const targetTop = section.offsetTop + section.offsetHeight + 8;
    const lenis = window.__beachmakerLenis;
    if (lenis) {
      lenis.scrollTo(targetTop, { immediate: true });
    } else {
      window.scrollTo({ top: targetTop, behavior: "auto" });
    }
    const after = document.getElementById("after-intro");
    after?.focus({ preventScroll: true });
  }

  return (
    <section ref={sectionRef} id="intro" className="intro-stage relative bg-bathysmal">
      <div ref={pinRef} className="intro-pin relative h-[100svh] min-h-[100svh] overflow-x-clip overflow-y-hidden">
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
        <div className="scrim-editorial absolute inset-0" />

        <div
          ref={copyRef}
          className="relative z-10 flex h-full flex-col justify-end px-5 pt-28 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:px-12 md:pb-20 md:pt-36"
        >
          <p
            data-intro-line
            className="overflow-hidden text-[12px] font-medium uppercase tracking-[0.28em] text-champagne"
          >
            <span className="block">Madeira Beach</span>
          </p>
          <h1 className="mt-3 max-w-4xl font-serif text-[2.55rem] leading-[0.98] text-ivory sm:mt-4 sm:text-5xl md:text-7xl">
            <span data-intro-line className="block overflow-hidden">
              <span className="block">The Beachmaker</span>
            </span>
            <span
              data-intro-line
              className="mt-2 block overflow-hidden font-serif text-xl italic text-goldsands sm:mt-3 sm:text-2xl md:text-3xl"
            >
              <span className="block">Autograph Collection Residences</span>
            </span>
          </h1>
          <p
            data-intro-line
            className="overflow-hidden font-serif text-lg italic text-ivory sm:text-xl md:text-2xl"
          >
            <span className="mt-4 block sm:mt-5">The glamour of your everyday</span>
          </p>
          <p
            data-intro-line
            className="overflow-hidden text-[13px] leading-5 text-ivory/85 sm:text-sm sm:leading-6 md:text-base"
          >
            <span className="mt-3 block max-w-[min(36rem,calc(100%-0.5rem))] pr-2 sm:mt-4 sm:max-w-xl md:pr-0">
              161 fee-simple Resort Residences with 90 personal-use days, plus 10 Private Penthouse
              Residences — deeded Gulf Coast ownership with expertly managed, effortless ownership
              outside your stays.
            </span>
          </p>
          <div data-intro-line className="mt-6 overflow-hidden sm:mt-8">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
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
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
