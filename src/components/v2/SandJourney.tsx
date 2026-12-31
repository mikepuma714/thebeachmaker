"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import printData from "../../../public/images/brand/footprints-positions.json";

gsap.registerPlugin(ScrollTrigger);

type PrintBox = { x: number; y: number; w: number; h: number };

const SOURCE_W = printData.frame[0] ?? 480;
const SOURCE_H = printData.frame[1] ?? 848;
/** Array order = top → bottom (toes point DOWN). */
const PRINTS: PrintBox[] = printData.prints.map((p) => ({
  x: p.x,
  y: p.y,
  w: p.w,
  h: p.h,
}));

/** Matches Header inner bar height. */
const HEADER_H = 76;

/**
 * Reveal count from section scroll progress.
 * progress 0 = section top at header bottom; 1 = section bottom at viewport bottom.
 * Print 1 visible by ≈0.02; last done by ≈0.9; evenly spaced top→bottom.
 */
function revealCountFromProgress(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  if (p < 0.02) return p > 0.001 ? 1 : 0;
  const t = Math.min(1, (p - 0.02) / 0.88); // 0..1 across [0.02, 0.9]
  return Math.min(PRINTS.length, Math.floor(t * PRINTS.length) + 1);
}

/**
 * Path-to-Ownership shoreline strip ONLY.
 * Desktop: sticky viewport strip under the header, clipped to this section.
 * Mobile: full-width poster block at the section top.
 */
export function ProcessShoreline({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const coverImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const strip = stripRef.current;
    const cover = coverRef.current;
    const video = videoRef.current;
    if (!section || !strip || !cover) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;

    const coverImg = new window.Image();
    coverImg.decoding = "async";
    coverImg.src = "/images/brand/footprints-cover.png";
    coverImgRef.current = coverImg;

    function objectFitCoverLeft(cw: number, ch: number) {
      const scale = Math.max(cw / SOURCE_W, ch / SOURCE_H);
      const dw = SOURCE_W * scale;
      const dh = SOURCE_H * scale;
      return { scale, dw, dh, ox: 0, oy: (ch - dh) / 2 };
    }

    function paintCover(revealCount: number) {
      const img = coverImgRef.current;
      if (!img?.naturalWidth || !cover) return;
      const cw = cover.clientWidth;
      const ch = cover.clientHeight;
      if (!cw || !ch) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cover.width = Math.round(cw * dpr);
      cover.height = Math.round(ch * dpr);
      const ctx = cover.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const { scale, dw, dh, ox, oy } = objectFitCoverLeft(cw, ch);
      ctx.drawImage(img, ox, oy, dw, dh);

      ctx.globalCompositeOperation = "destination-out";
      const n = Math.min(PRINTS.length, Math.max(0, revealCount));
      for (let i = 0; i < n; i += 1) {
        const p = PRINTS[i];
        const cx = ox + (p.x + p.w / 2) * scale;
        const cy = oy + (p.y + p.h / 2) * scale;
        const feather = Math.max(14, Math.min(p.w, p.h) * 0.28) * scale;
        const rx = (p.w / 2) * scale + feather;
        const ry = (p.h / 2) * scale + feather;
        const inner = Math.min(rx, ry) * 0.22;
        const outer = Math.max(rx, ry);
        const grad = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(0.55, "rgba(0,0,0,0.92)");
        grad.addColorStop(0.82, "rgba(0,0,0,0.35)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    if (reduced || !desktop) {
      return;
    }

    let revealed = 0;
    const seal = () => {
      const cw = cover.clientWidth;
      const ch = cover.clientHeight;
      if (!cw || !ch) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cover.width = Math.round(cw * dpr);
      cover.height = Math.round(ch * dpr);
      const c = cover.getContext("2d");
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = "#c4a574";
      c.fillRect(0, 0, cw, ch);
    };
    seal();

    const onLoad = () => paintCover(revealed);
    if (coverImg.complete) onLoad();
    else coverImg.onload = onLoad;

    const resize = () => {
      if (coverImg.complete) paintCover(revealed);
      else seal();
    };
    window.addEventListener("resize", resize);

    const ctx = gsap.context(() => {
      // Progress: 0 when section top hits header bottom; 1 when section bottom hits viewport bottom
      ScrollTrigger.create({
        trigger: section,
        start: `top top+=${HEADER_H}`,
        end: "bottom bottom",
        scrub: 0.2,
        onUpdate: (self) => {
          const count = revealCountFromProgress(self.progress);
          if (count !== revealed) {
            revealed = count;
            paintCover(revealed);
          }
          section.dataset.shorelineProgress = self.progress.toFixed(3);
          section.dataset.shorelinePrints = String(revealed);
        },
        onRefresh: (self) => {
          revealed = revealCountFromProgress(self.progress);
          paintCover(revealed);
          section.dataset.shorelineProgress = self.progress.toFixed(3);
          section.dataset.shorelinePrints = String(revealed);
        },
      });
    }, section);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) void video?.play().catch(() => undefined);
          else video?.pause();
        }
      },
      { threshold: 0.02 },
    );
    io.observe(section);
    void video?.play().catch(() => undefined);

    return () => {
      io.disconnect();
      window.removeEventListener("resize", resize);
      ctx.revert();
    };
  }, []);

  const stripWidth = "clamp(360px, 34vw, 520px)";

  return (
    <section
      ref={sectionRef}
      id="path-to-ownership"
      className="process-shoreline relative scroll-mt-[76px] bg-linen-deep/60"
      data-process-shoreline
      /* Clip descendants so the strip cannot paint over Founders.
         overflow:clip + clip-path — sticky still works (clip does not create a scrollport). */
      style={{ overflow: "clip", clipPath: "inset(0)" }}
    >
      {/*
        Desktop strip: absolute from the SECTION TOP (no offset/margin).
        Inner sticky fills from under the header to the viewport bottom and
        stays pinned while Path scrolls; section clip removes it at exit.
      */}
      <aside
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden lg:block"
        style={{ width: stripWidth, top: 0, bottom: 0 }}
        data-shoreline-strip
      >
        <div
          ref={stripRef}
          className="w-full overflow-hidden"
          style={{
            position: "sticky",
            top: HEADER_H,
            height: `calc(100svh - ${HEADER_H}px)`,
            maxHeight: `calc(100svh - ${HEADER_H}px)`,
          }}
        >
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover object-left"
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/brand/shoreline-footprints-poster.webp"
          >
            <source src="/media/shoreline-footprints.webm" type="video/webm" />
            <source src="/media/shoreline-footprints.mp4" type="video/mp4" />
          </video>
          <canvas
            ref={coverRef}
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-linen-deep/50 to-transparent" />
        </div>
      </aside>

      {/* Mobile: full-width block flush to section top */}
      <div
        aria-hidden="true"
        className="relative z-10 w-full overflow-hidden lg:hidden"
        data-mobile-shoreline
        style={{ height: "clamp(300px, 42vw, 340px)" }}
      >
        <img
          src="/images/brand/shoreline-footprints-poster.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "42% center" }}
        />
      </div>

      <div className="relative z-0 px-5 py-16 md:px-8 md:py-20 lg:pl-[calc(clamp(360px,34vw,520px)+1.25rem)]">
        {children}
      </div>
    </section>
  );
}

/** @deprecated */
export function ShorelineJourney({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function SandChapterBreak() {
  return null;
}

export function SandJourney() {
  return null;
}
