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
 * Continuous camera path — skip source dissolve frames 145–185 (0-indexed).
 * Path: aerial → arrival → lobby (0–144), hard cut to suite (186–209).
 */
const CLEAN: number[] = [
  ...Array.from({ length: 145 }, (_, i) => i),
  ...Array.from({ length: FRAME_COUNT - 186 }, (_, i) => 186 + i),
];

/** Autoplays first ~2s of aerial drift before scroll is needed. */
const INTRO_END_FRAME = 24;
const INTRO_DURATION = 2.1;

/**
 * Scroll timeline (pin progress 0–1) on ~900vh stage / ~800vh pin:
 * text hold ≈ 90–110vh, camera legs ≈ 220–250vh each.
 *
 *  0.00–0.14  text 0 (Arrive) — in / hold / out   [frame frozen at intro end]
 *  0.14–0.42  camera → lobby end                  [intro → 144]
 *  0.42–0.56  text 1 (Ownership)                  [hold 144]
 *  0.56–0.82  camera → suite                      [144 → cut → 186 hold]
 *  0.82–1.00  text 2 (Suite) through pin end      [hold 186]
 */
const CHAPTERS = [
  {
    eyebrow: "Madeira Beach",
    title: "Arrive on the Gulf",
    body: "One mile from John's Pass — 161 Resort Residences and 10 Private Penthouse Residences at Autograph Collection.",
  },
  {
    eyebrow: "Ownership",
    title: "You own your Residence",
    body: "Deeded Gulf Coast ownership with 90 personal-use days on Resort Residences — hotel-managed outside your stays.",
  },
  {
    eyebrow: "Inside",
    title: "Step into your suite",
    body: "The journey ends where ownership feels like home — refined Residences ready for coastal living.",
  },
] as const;

const SUITE_HOLD = 186;
const LOBBY_END = 144;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Cover-draw with slight overscale + bias away from BR round logo watermark
 * and slight BL GENESIS text.
 */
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
  // Crop BR logo / BL GENESIS / right-edge source artifacts out of view.
  const zoom = 1.34;
  const zw = drawWidth * zoom;
  const zh = drawHeight * zoom;
  const zx = dx - (zw - drawWidth) * 0.58;
  const zy = dy - (zh - drawHeight) * 0.62;
  ctx.drawImage(image, zx, zy, zw, zh);
}

/** Single-frame map — never blends two full-bleed scenes. Hard cut 144→186. */
function frameFromProgress(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));

  if (p < 0.14) return INTRO_END_FRAME;

  if (p < 0.42) {
    const t = (p - 0.14) / (0.42 - 0.14);
    return Math.round(lerp(INTRO_END_FRAME, LOBBY_END, t));
  }

  if (p < 0.56) return LOBBY_END;

  if (p < 0.82) {
    const t = (p - 0.56) / (0.82 - 0.56);
    // Scrub lobby tail then hard-cut into suite; settle on sharp suite frame.
    // Path indices: CLEAN[0]=0 … CLEAN[144]=144, CLEAN[145]=186 …
    const startIdx = LOBBY_END; // 144
    const suiteIdx = CLEAN.indexOf(SUITE_HOLD); // 145
    const endIdx = Math.min(CLEAN.length - 1, suiteIdx + 8); // brief suite settle
    if (t < 0.88) {
      const local = t / 0.88;
      const idx = Math.round(lerp(startIdx, endIdx, local));
      return CLEAN[Math.min(CLEAN.length - 1, Math.max(0, idx))];
    }
    return SUITE_HOLD;
  }

  return SUITE_HOLD;
}

type TextState = { chapter: number; opacity: number; y: number };

/**
 * Exactly one crisp copy block. Full fade to 0 before the next chapter starts.
 * Suite holds through pin end (no blank beat).
 */
function textFromProgress(progress: number, introSettled: boolean): TextState {
  if (!introSettled) return { chapter: 0, opacity: 0, y: 18 };

  const p = Math.min(1, Math.max(0, progress));

  // Chapter 0 — Arrive (fade-in is played once after autoplay settle;
  // scroll only holds then fades out — ~90vh hold on an 800vh pin).
  if (p < 0.14) {
    if (p < 0.115) return { chapter: 0, opacity: 1, y: 0 };
    const t = (p - 0.115) / 0.025;
    return { chapter: 0, opacity: 1 - t, y: lerp(0, -10, t) };
  }

  // Camera gap — preload next chapter while fully faded (no ghosting copy)
  if (p < 0.42) return { chapter: 1, opacity: 0, y: 18 };

  // Chapter 1 — Ownership
  if (p < 0.56) {
    const local = (p - 0.42) / (0.56 - 0.42);
    if (local < 0.12) {
      const t = local / 0.12;
      return { chapter: 1, opacity: t, y: lerp(18, 0, t) };
    }
    if (local < 0.82) return { chapter: 1, opacity: 1, y: 0 };
    const t = (local - 0.82) / 0.18;
    return { chapter: 1, opacity: 1 - t, y: lerp(0, -10, t) };
  }

  // Camera gap — preload suite copy while fully faded
  if (p < 0.82) return { chapter: 2, opacity: 0, y: 18 };

  // Chapter 2 — Suite (hold through pin end)
  const local = (p - 0.82) / (1 - 0.82);
  if (local < 0.12) {
    const t = local / 0.12;
    return { chapter: 2, opacity: t, y: lerp(18, 0, t) };
  }
  return { chapter: 2, opacity: 1, y: 0 };
}

export function HeroCanvas() {
  const { openInquiry } = useInquiry();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrub, setScrub] = useState(false);
  const [framesReady, setFramesReady] = useState(false);
  const [textOpacity, setTextOpacity] = useState(0);
  const [textY, setTextY] = useState(18);
  const [displayChapter, setDisplayChapter] = useState(0);
  const displayChapterRef = useRef(0);
  const textOpacityRef = useRef(0);
  const introSettledRef = useRef(false);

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
      introSettledRef.current = false;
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
    let trigger: ScrollTrigger | null = null;
    let introTween: gsap.core.Tween | null = null;
    let revealTween: gsap.core.Tween | null = null;
    let revealingFirstCopy = false;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvasEl.clientWidth;
      const h = canvasEl.clientHeight;
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
      const ctx = canvasEl.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (lastFrame >= 0) paintFrame(lastFrame);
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
      // Solid bathysmal base first — never let the poster show through edges,
      // then a single cover draw (no stacked frames / no opacity crossfade).
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0c1218";
      ctx.fillRect(0, 0, w, h);
      const a = nearest(hi, i0) || nearest(lo, i0);
      if (a) drawCover(ctx, a, w, h);
      lastFrame = i0;
    }

    function applyText(progress: number) {
      const text = textFromProgress(progress, introSettledRef.current);
      // Swap headline only while fully faded — never two titles at once.
      // Gaps return the upcoming chapter at opacity 0 so the next fade-in is ready.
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

    document.documentElement.dataset.heroProgress = "0";
    introSettledRef.current = false;
    setTextOpacity(0);

    const ctx = gsap.context(() => {
      trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        // bottom bottom ⇒ pin lasts (sectionHeight - 100vh). CSS height must
        // match so progress=1 lands as the next section reaches the viewport.
        end: "bottom bottom",
        pin: pin,
        pinType: "fixed",
        // Lag behind Lenis so frames ease toward the target (La Vida feel).
        scrub: 1.2,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (!introSettledRef.current) {
            // Intro tween owns paint + copy stays hidden until settle.
            return;
          }
          const frame = frameFromProgress(self.progress);
          if (frame !== lastFrame) paintFrame(frame);
          // Don't clobber the post-intro rise/fade of the first copy.
          if (!revealingFirstCopy || self.progress > 0.02) {
            applyText(self.progress);
          }
          document.documentElement.dataset.heroProgress = self.progress.toFixed(3);
          if (self.progress > 0.9) {
            document.documentElement.dataset.heroExit = "1";
          } else {
            delete document.documentElement.dataset.heroExit;
          }
        },
      });
    }, section);

    (async () => {
      // Prefer early aerial frames first so intro can start ASAP.
      const introSeed = Array.from({ length: INTRO_END_FRAME + 1 }, (_, i) => i);
      await Promise.all(introSeed.map((i) => load(LO(i), i, lo)));
      if (cancelled) return;
      paintFrame(0);
      setFramesReady(true);

      // Soft-lock scroll during intro so the first copy waits for settle.
      const lenis = window.__beachmakerLenis;
      lenis?.stop();

      const intro = { f: 0 };
      introTween = gsap.to(intro, {
        f: INTRO_END_FRAME,
        duration: INTRO_DURATION,
        ease: "power1.inOut",
        onUpdate: () => {
          if (cancelled) return;
          paintFrame(Math.round(intro.f));
        },
        onComplete: () => {
          if (cancelled) return;
          introSettledRef.current = true;
          lenis?.start();
          paintFrame(INTRO_END_FRAME);
          displayChapterRef.current = 0;
          setDisplayChapter(0);
          // First copy fades + rises after the camera settles (no scroll needed).
          revealingFirstCopy = true;
          const reveal = { o: 0, y: 18 };
          revealTween = gsap.to(reveal, {
            o: 1,
            y: 0,
            duration: 0.95,
            ease: "power2.out",
            onUpdate: () => {
              if (cancelled) return;
              textOpacityRef.current = reveal.o;
              setTextOpacity(reveal.o);
              setTextY(reveal.y);
            },
            onComplete: () => {
              revealingFirstCopy = false;
              applyText(trigger?.progress ?? 0);
            },
          });
          ScrollTrigger.update();
        },
      });

      // Continue loading the rest of the sequence in the background.
      await Promise.all(Array.from({ length: FRAME_COUNT }, (_, i) => load(LO(i), i, lo)));
      if (cancelled) return;
      await Promise.all(Array.from({ length: FRAME_COUNT }, (_, i) => load(HI(i), i, hi)));
      if (!cancelled && lastFrame >= 0) paintFrame(lastFrame);
    })();

    return () => {
      cancelled = true;
      introTween?.kill();
      revealTween?.kill();
      window.__beachmakerLenis?.start();
      window.removeEventListener("resize", resize);
      delete document.documentElement.dataset.heroProgress;
      delete document.documentElement.dataset.heroExit;
      ctx.revert();
      setFramesReady(false);
      introSettledRef.current = false;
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
                ? {
                    // Keep CTAs with suite copy through pin end; otherwise match text fade
                    opacity: displayChapter === 2 ? Math.max(textOpacity, 0.85) : textOpacity,
                  }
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
