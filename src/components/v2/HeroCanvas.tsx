"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { exploreTier } from "@/lib/explore-tier";
import type { TierId } from "@/lib/availability/types";
import { touchScrollTriggerVars } from "@/lib/scroll-root";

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

/** Room index of source frame 108 (~4.5s): the bedroom is on screen. */
const BEDROOM_INDEX = 86;
/** Hold a settled bedroom frame (pricing readable) — skip the long post-arrival scrub. */
const SUITE_HOLD_FRAME = BEDROOM_INDEX + 10;

/**
 * Pin progress — journey ends soon after suite pricing settles (no 6-scroll dead hold).
 * 0–PAN_END: exterior pan
 * PAN_END–DISSOLVE_END: balcony dissolve
 * DISSOLVE_END–SUITE_END: balcony → bedroom + pricing fade-in
 * SUITE_END–ROOM_END: brief settled hold, then pin releases into #available
 */
const PAN_END = 0.48;
const DISSOLVE_END = 0.51;
const SUITE_END = 0.96;
const ROOM_END = 0.995;

const OVERLAY_MAX = 0.68;

const REASONS = [
  "Effortless ownership. You own it. Fully furnished, fully managed.",
  "Millions of annual visitors, an award-winning beach, two resort pools, and breathtaking event venues drive demand.",
  "Only 161 hotel residences, with no resort of this caliber nearby—built to stay in high demand.",
] as const;

const PRICING_CARDS: {
  id: TierId;
  eyebrow: string;
  price: string;
  downNote: string;
  title: string;
}[] = [
  {
    id: "standard",
    eyebrow: "KING, DOUBLE QUEEN, AND CABANA",
    price: "$837,583",
    downNote: "Only 20% down ($167,517) to reserve until 2028 closing",
    title: "King & Double Queen Suites",
  },
  {
    id: "premium",
    eyebrow: "VILLAS, FAMILY, ENTERTAINMENT, HOSPITALITY, EXECUTIVE",
    price: "$1,898,593",
    downNote: "Only 20% down ($379,719) to reserve until 2028 closing",
    title: "Premium Suites",
  },
  {
    id: "penthouse",
    eyebrow: "INDIVIDUAL PENTHOUSE PRICING",
    price: "$3,270,000 – $4,339,500",
    downNote: "Only 20% down ($654,000 – $867,900) to reserve until 2028 closing",
    title: "Private Penthouses",
  },
];

type IntroPhase =
  | "typewriter"
  | "brands"
  | "reasons-lead"
  | "reasons"
  | "scroll-cue"
  | "done";

type Camera = {
  panFrame: number;
  roomFrame: number;
  mix: number;
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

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
  if (p <= DISSOLVE_END) {
    const u = (p - PAN_END) / (DISSOLVE_END - PAN_END);
    return {
      panFrame: PAN_COUNT - 1,
      roomFrame: 0,
      mix: clamp01(u),
    };
  }
  if (p <= SUITE_END) {
    const u = (p - DISSOLVE_END) / (SUITE_END - DISSOLVE_END);
    return {
      panFrame: PAN_COUNT - 1,
      roomFrame: Math.round(u * SUITE_HOLD_FRAME),
      mix: 1,
    };
  }
  return {
    panFrame: PAN_COUNT - 1,
    roomFrame: SUITE_HOLD_FRAME,
    mix: 1,
  };
}

function overlayFromProgress(progress: number, introDone: boolean, introOverlay: number) {
  if (!introDone) return introOverlay;
  const p = clamp01(progress);
  if (p <= 0.04) return lerp(introOverlay, 0, p / 0.04);
  return 0;
}

function suitePricingOpacity(progress: number, canvasPath: boolean) {
  if (canvasPath) {
    const camera = cameraFromProgress(progress);
    if (camera.mix < 1 || camera.roomFrame < BEDROOM_INDEX) return 0;
    const into = camera.roomFrame - BEDROOM_INDEX;
    if (into < 8) return into / 8;
    return 1;
  }
  // Mobile image-swap journey: suite lands after the mid-point
  if (progress < 0.42) return 0;
  return clamp01((progress - 0.42) / 0.18);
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

function PricingCards({ compact }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "mt-1.5 grid min-h-0 flex-1 grid-cols-1 content-end gap-1"
          : "mt-3 grid min-h-0 flex-1 grid-cols-1 content-end gap-2 sm:mt-8 sm:flex-none sm:grid-cols-3 sm:gap-4 sm:overflow-visible"
      }
      data-pricing-cards
    >
      {PRICING_CARDS.map((card) => (
        <article
          key={card.id}
          className={
            compact
              ? "flex flex-col rounded-sm border border-white/40 bg-[#1D252D]/72 px-2.5 py-1.5 backdrop-blur-md"
              : "flex flex-col rounded-sm border border-white/40 bg-[#1D252D]/68 p-3 backdrop-blur-md sm:p-5 md:p-6"
          }
          data-pricing-card={card.id}
        >
          <p
            className={
              compact
                ? "truncate text-[7px] uppercase tracking-[0.1em] text-ivory/70"
                : "text-[8px] uppercase tracking-[0.12em] text-ivory/70 sm:text-[10px] sm:tracking-[0.16em]"
            }
          >
            {card.eyebrow}
          </p>
          <p
            className={
              compact
                ? "mt-0.5 font-serif text-[15px] leading-none tabular-nums text-ivory"
                : "mt-1.5 font-serif text-lg tabular-nums text-ivory sm:mt-3 sm:text-3xl md:text-[2rem]"
            }
          >
            {card.price}
          </p>
          <p
            className={
              compact
                ? "mt-0.5 text-[9px] leading-tight text-ivory/85"
                : "mt-1 text-[10px] leading-snug text-ivory/85 sm:mt-2 sm:text-[12px] md:text-[13px]"
            }
          >
            {card.downNote}
          </p>
          <p
            className={
              compact
                ? "mt-0.5 font-serif text-[12px] leading-tight text-ivory"
                : "mt-1.5 font-serif text-sm leading-snug text-ivory sm:mt-2.5 sm:text-lg md:text-xl"
            }
          >
            {card.title}
          </p>
          <button
            type="button"
            onClick={() => exploreTier(card.id)}
            className={
              compact
                ? "mt-1 inline-flex min-h-7 w-full items-center justify-center border border-ivory/50 px-2 py-1 text-[8px] uppercase tracking-[0.1em] text-ivory"
                : "mt-2.5 inline-flex min-h-9 w-full items-center justify-center border border-ivory/50 px-3 py-1.5 text-[9px] uppercase tracking-[0.12em] text-ivory transition-colors hover:border-ivory hover:bg-ivory/10 sm:mt-5 sm:min-h-11 sm:py-2.5 sm:text-[11px] sm:tracking-[0.16em]"
            }
            data-explore-available={card.id}
          >
            Explore What&apos;s Available
          </button>
        </article>
      ))}
    </div>
  );
}

export function HeroCanvas() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const topScrimRef = useRef<HTMLDivElement>(null);
  const bottomScrimRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRef<HTMLDivElement>(null);
  const reasonsLayerRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const suiteStillRef = useRef<HTMLImageElement>(null);
  /** Continuous scroll progress — NEVER mirrored into React state (iOS vibration). */
  const progressRef = useRef(0);
  const introOverlayRef = useRef(0);
  const introDoneRef = useRef(false);
  const canvasPathRef = useRef(false);

  /** Desktop canvas frame-scrub path */
  const [canvasPath, setCanvasPath] = useState(false);
  const [framesReady, setFramesReady] = useState(false);

  const [introPhase, setIntroPhase] = useState<IntroPhase>("typewriter");
  const [typewriterText, setTypewriterText] = useState("");
  const [introSkipped, setIntroSkipped] = useState(false);
  const [visibleReasonCount, setVisibleReasonCount] = useState(0);

  const reducedMotionRef = useRef(false);
  const introDone = introSkipped || introPhase === "done";
  introDoneRef.current = introDone;
  canvasPathRef.current = canvasPath;

  /** Apply scroll-driven visuals via DOM only — no setState, no CSS transitions. */
  const applyHeroProgress = useCallback((progress: number) => {
    progressRef.current = progress;
    const veil = overlayFromProgress(progress, introDoneRef.current, introOverlayRef.current);
    const pricing = suitePricingOpacity(progress, canvasPathRef.current);
    const suite = !canvasPathRef.current && progress > 0.42;

    if (veilRef.current) {
      veilRef.current.style.background = `rgba(29, 37, 45, ${veil})`;
      veilRef.current.dataset.heroVeil = veil.toFixed(2);
    }
    if (topScrimRef.current) topScrimRef.current.style.opacity = String(pricing);
    if (bottomScrimRef.current) bottomScrimRef.current.style.opacity = String(pricing);
    if (pricingRef.current) {
      pricingRef.current.style.opacity = String(pricing);
      pricingRef.current.style.pointerEvents = pricing > 0.4 ? "auto" : "none";
      pricingRef.current.setAttribute("aria-hidden", pricing < 0.05 ? "true" : "false");
    }
    if (posterRef.current) posterRef.current.style.opacity = suite ? "0" : "1";
    if (suiteStillRef.current) suiteStillRef.current.style.opacity = suite ? "1" : "0";
    if (reasonsLayerRef.current) {
      const hide =
        introDoneRef.current && (progress >= 0.06 || suite || pricing >= 0.05);
      reasonsLayerRef.current.style.opacity = hide ? "0" : "1";
      reasonsLayerRef.current.style.pointerEvents = hide ? "none" : "auto";
      reasonsLayerRef.current.setAttribute("aria-hidden", hide ? "true" : "false");
    }

    document.documentElement.dataset.heroProgress = progress.toFixed(3);
    if (progress > 0.92) document.documentElement.dataset.heroExit = "1";
    else delete document.documentElement.dataset.heroExit;
  }, []);

  const finishIntro = useCallback(() => {
    setIntroPhase("done");
    setIntroSkipped(true);
    setTypewriterText("Welcome to The Beachmaker");
    setVisibleReasonCount(3);
    introOverlayRef.current = OVERLAY_MAX;
    introDoneRef.current = true;
    applyHeroProgress(progressRef.current);
  }, [applyHeroProgress]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => {
      reducedMotionRef.current = motion.matches;
      // Canvas scrub on desktop width; mobile/coarse uses image-swap journey (still pinned).
      setCanvasPath(desktop.matches && !coarse.matches && !motion.matches);
      if (motion.matches) finishIntro();
    };
    update();
    motion.addEventListener("change", update);
    desktop.addEventListener("change", update);
    coarse.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
    };
  }, [finishIntro]);

  /* Intro lock until scroll-cue — Lenis stop only when present (desktop). */
  useEffect(() => {
    const lenis = window.__beachmakerLenis;
    if (introDone) {
      document.body.style.overflow = "";
      document.documentElement.classList.remove("lenis-stopped");
      lenis?.start();
      return;
    }
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("lenis-stopped");
    lenis?.stop();
    return () => {
      document.body.style.overflow = "";
      document.documentElement.classList.remove("lenis-stopped");
      window.__beachmakerLenis?.start();
    };
  }, [introDone]);

  useEffect(() => {
    if (introPhase === "done" || reducedMotionRef.current) return;

    const full = "Welcome to The Beachmaker";
    if (introPhase === "typewriter") {
      const overlayTween = { v: 0 };
      gsap.to(overlayTween, {
        v: OVERLAY_MAX,
        duration: 1.8,
        ease: "power2.out",
        onUpdate: () => {
          introOverlayRef.current = overlayTween.v;
          applyHeroProgress(progressRef.current);
        },
      });

      let i = 0;
      let cancelled = false;
      const step = () => {
        if (cancelled) return;
        i += 1;
        setTypewriterText(full.slice(0, i));
        if (i >= full.length) {
          window.setTimeout(() => {
            if (!cancelled) setIntroPhase("brands");
          }, 500);
        } else {
          window.setTimeout(step, 42);
        }
      };
      step();
      return () => {
        cancelled = true;
      };
    }

    const timers: number[] = [];
    if (introPhase === "brands") {
      timers.push(window.setTimeout(() => setIntroPhase("reasons-lead"), 2400));
    } else if (introPhase === "reasons-lead") {
      timers.push(window.setTimeout(() => setIntroPhase("reasons"), 1600));
    } else if (introPhase === "reasons") {
      timers.push(window.setTimeout(() => setIntroPhase("scroll-cue"), 3600));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [introPhase, applyHeroProgress]);

  useEffect(() => {
    if (introPhase !== "reasons" || reducedMotionRef.current) return;
    const timers = [
      window.setTimeout(() => setVisibleReasonCount(1), 180),
      window.setTimeout(() => setVisibleReasonCount(2), 900),
      window.setTimeout(() => setVisibleReasonCount(3), 1700),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [introPhase]);

  useEffect(() => {
    if (introDone || introPhase !== "scroll-cue") return;
    // Passive only — never preventDefault (native iOS momentum)
    const onScrollIntent = () => finishIntro();
    const scroller = document.getElementById("page-scroll");
    window.addEventListener("wheel", onScrollIntent, { passive: true });
    window.addEventListener("touchmove", onScrollIntent, { passive: true });
    scroller?.addEventListener("scroll", onScrollIntent, { passive: true });
    return () => {
      window.removeEventListener("wheel", onScrollIntent);
      window.removeEventListener("touchmove", onScrollIntent);
      scroller?.removeEventListener("scroll", onScrollIntent);
    };
  }, [introDone, introPhase, finishIntro]);

  /* Desktop canvas scrub */
  useEffect(() => {
    if (!canvasPath || !introDone) {
      if (!canvasPath) setFramesReady(false);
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
    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: pin,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        ...touchScrollTriggerVars(),
        pinType: "fixed",
        onUpdate: (self) => {
          const p = self.progress;
          paint(cameraFromProgress(p));
          applyHeroProgress(p);
        },
      });
    }, section);

    (async () => {
      const seed = Array.from({ length: 12 }, (_, i) => i);
      await Promise.all(seed.map((i) => loadInto(panLo(i), i, panLoFrames)));
      if (cancelled) return;
      resize();
      paint(cameraFromProgress(0));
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
  }, [canvasPath, introDone, applyHeroProgress]);

  /* Mobile/tablet: cinematic pin driven by native scroll (no Lenis, no touch hijack). */
  useEffect(() => {
    if (canvasPath || !introDone || reducedMotionRef.current) return;
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin: pin,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        ...touchScrollTriggerVars(),
        pinType: "fixed",
        onUpdate: (self) => {
          applyHeroProgress(self.progress);
        },
      });
    }, section);

    applyHeroProgress(0);
    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
      delete document.documentElement.dataset.heroProgress;
      delete document.documentElement.dataset.heroExit;
    };
  }, [canvasPath, introDone, applyHeroProgress]);

  function skipIntro() {
    finishIntro();
  }

  function skipToContent() {
    finishIntro();
    const section = sectionRef.current;
    if (!section) return;
    window.setTimeout(() => {
      const targetTop = section.offsetTop + section.offsetHeight + 8;
      const lenis = window.__beachmakerLenis;
      if (lenis) lenis.scrollTo(targetTop, { immediate: false });
      else {
        const scroller = document.getElementById("page-scroll");
        if (scroller && document.documentElement.classList.contains("is-touch-scroll")) {
          scroller.scrollTo({ top: targetTop, behavior: "smooth" });
        } else {
          window.scrollTo({ top: targetTop, behavior: "smooth" });
        }
      }
      document.getElementById("after-intro")?.focus({ preventScroll: true });
    }, 60);
  }

  const showReasons =
    !introDone &&
    (introPhase === "reasons-lead" || introPhase === "reasons" || introPhase === "scroll-cue");
  const showWelcome = !introDone && (introPhase === "typewriter" || introPhase === "brands");
  const compactPricing = !canvasPath;

  return (
    <section
      ref={sectionRef}
      id="intro"
      className={`hero-v2-stage relative overflow-x-clip bg-bathysmal ${
        !canvasPath && introDone ? "hero-v2-stage--mobile-journey" : ""
      }`}
    >
      <div
        ref={pinRef}
        className="hero-v2-pin relative overflow-x-clip overflow-y-hidden bg-bathysmal"
      >
        {/* Dual stills — opacity toggled via DOM refs (never React setState / CSS transition). */}
        <Image
          ref={posterRef}
          src="/images/hero-poster.webp"
          alt="Golden-hour Gulf-side view of The Beachmaker at sunset"
          fill
          priority
          sizes="100vw"
          className={`object-cover object-[42%_35%] ${
            canvasPath && framesReady ? "opacity-0" : "opacity-100"
          }`}
        />
        {!canvasPath ? (
          <Image
            ref={suiteStillRef}
            src="/images/suite-king-bedroom.webp"
            alt="King Residence bedroom"
            fill
            sizes="100vw"
            className="object-cover object-[50%_45%] opacity-0"
            aria-hidden
          />
        ) : null}
        {canvasPath ? (
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 h-full w-full ${framesReady ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
        ) : null}

        <div
          ref={veilRef}
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ background: `rgba(29, 37, 45, ${OVERLAY_MAX})` }}
          aria-hidden
          data-hero-veil
        />

        <div
          ref={topScrimRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-[28%] bg-gradient-to-b from-[#1D252D]/65 via-[#1D252D]/25 to-transparent"
          style={{ opacity: 0 }}
          aria-hidden
          data-hero-top-scrim
        />

        <div
          ref={bottomScrimRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[55%] bg-gradient-to-t from-[#1D252D]/80 via-[#1D252D]/35 to-transparent"
          style={{ opacity: 0 }}
          aria-hidden
        />

        {showWelcome || showReasons ? (
          <div
            ref={reasonsLayerRef}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5 pt-24 pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-center text-ivory sm:px-8 md:pt-20"
            data-intro-phase={introPhase}
          >
            <button
              type="button"
              onClick={skipIntro}
              className="absolute right-4 top-[max(5.5rem,env(safe-area-inset-top)+4.5rem)] z-[25] text-[11px] uppercase tracking-[0.22em] text-ivory/55 hover:text-ivory sm:right-8"
            >
              Skip
            </button>

            <div
              className={`flex w-full max-w-4xl flex-col items-center justify-center ${
                showReasons ? "gap-5 sm:gap-6" : "gap-8 sm:gap-10"
              }`}
            >
              {showWelcome ? (
                <h1 className="max-w-[16ch] font-serif text-[2.35rem] leading-[1.05] tracking-tight sm:text-6xl md:text-7xl lg:text-[5.5rem]">
                  {typewriterText}
                  {introPhase === "typewriter" ? (
                    <span
                      className="ml-1 inline-block w-[0.08em] bg-ivory align-baseline motion-safe:animate-pulse"
                      style={{ height: "0.85em" }}
                      aria-hidden
                    />
                  ) : null}
                </h1>
              ) : null}

              {introPhase === "brands" ? (
                <div className="space-y-3 motion-safe:animate-[fadeIn_0.9s_ease-out]">
                  <p className="text-xs uppercase tracking-[0.28em] text-ivory/75 sm:text-sm md:text-base">
                    Autograph Collection Hotel
                  </p>
                  <p className="text-xs uppercase tracking-[0.28em] text-ivory/75 sm:text-sm md:text-base">
                    Marriott Branded Residences
                  </p>
                </div>
              ) : null}

              {showReasons ? (
                <p className="max-w-2xl font-serif text-[1.55rem] leading-snug motion-safe:animate-[fadeIn_0.7s_ease-out] sm:text-4xl md:text-5xl">
                  Here are 3 reasons to buy a residence.
                </p>
              ) : null}

              {introPhase === "reasons" || introPhase === "scroll-cue" ? (
                <ol className="mx-auto w-full max-w-2xl space-y-5 text-left sm:space-y-7">
                  {REASONS.map((reason, i) => {
                    const visible =
                      introPhase === "scroll-cue" ||
                      visibleReasonCount > i ||
                      reducedMotionRef.current;
                    return (
                      <li
                        key={reason}
                        className={`grid grid-cols-[2.5rem_1fr] items-start gap-x-3 sm:grid-cols-[3.5rem_1fr] sm:gap-x-5 ${
                          visible
                            ? "motion-safe:animate-[dropIn_0.55s_ease-out]"
                            : "invisible opacity-0"
                        }`}
                      >
                        <span className="font-serif text-4xl leading-none text-[#94795D] sm:text-5xl md:text-[3.75rem]">
                          {i + 1}
                        </span>
                        <p className="pt-[0.2em] text-[15px] leading-snug text-ivory/90 sm:text-[17px] md:text-[22px] md:leading-snug">
                          {reason}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              ) : null}

              {introPhase === "scroll-cue" ? (
                <div className="mt-1 flex flex-col items-center gap-5 motion-safe:animate-[fadeIn_0.7s_ease-out]">
                  <p className="max-w-md text-sm text-ivory/85 sm:text-lg">
                    Now that should be enough. But if you need more, scroll down.
                  </p>
                  <span className="flex flex-col items-center gap-2 text-ivory/45" aria-hidden>
                    <span className="h-9 w-px bg-ivory/40" />
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Suite pricing — compact on mobile so all 3 cards fit inside 100svh sticky frame */}
        <div
          ref={pricingRef}
          className={
            compactPricing
              ? "absolute inset-0 z-30 flex flex-col justify-end px-3 pb-[calc(4.25rem+env(safe-area-inset-bottom))] pt-[max(4.25rem,env(safe-area-inset-top)+3.5rem)]"
              : "absolute inset-0 z-30 flex flex-col justify-end px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-[max(5.75rem,env(safe-area-inset-top)+4.75rem)] md:px-10 md:pb-10 md:pt-28 lg:px-12"
          }
          style={{ opacity: 0, pointerEvents: "none" }}
          aria-hidden
          data-suite-pricing
        >
          <h2
            className={
              compactPricing
                ? "max-w-xl shrink-0 font-serif text-[1.15rem] leading-snug text-ivory"
                : "max-w-xl shrink-0 font-serif text-[1.35rem] leading-snug text-ivory sm:text-3xl md:text-4xl lg:text-[2.75rem]"
            }
          >
            The reasons to buy are simple.
            <span className="mt-0.5 block">So is the pricing.</span>
          </h2>

          <PricingCards compact={compactPricing} />

          {introDone ? (
            <button
              type="button"
              onClick={skipToContent}
              className={
                compactPricing
                  ? "mt-1.5 shrink-0 self-start text-[9px] uppercase tracking-[0.16em] text-ivory/65 underline-offset-4"
                  : "mt-3 shrink-0 self-start text-[10px] uppercase tracking-[0.18em] text-ivory/65 underline-offset-4 hover:text-ivory hover:underline sm:mt-5"
              }
            >
              Skip intro
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
