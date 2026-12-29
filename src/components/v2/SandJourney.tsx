"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import printData from "../../../public/images/brand/footprints-positions.json";

gsap.registerPlugin(ScrollTrigger);

type PrintBox = { x: number; y: number; w: number; h: number };

const SOURCE_W = printData.frame[0] ?? 480;
const SOURCE_H = printData.frame[1] ?? 848;
/** Live coords from footprints-positions.json (pressed-in dents, x ~387–450). */
const PRINTS: PrintBox[] = printData.prints.map((p) => ({
  x: p.x,
  y: p.y,
  w: p.w,
  h: p.h,
}));

/**
 * Path-to-Ownership shoreline strip ONLY.
 * Entire strip appears on section enter; footprints reveal by opening soft
 * elliptical holes in footprints-cover.png over the live video (never icons).
 */
export function ProcessShoreline({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const coverRef = useRef<HTMLCanvasElement>(null);
  const coverImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const strip = stripRef.current;
    const video = videoRef.current;
    const cover = coverRef.current;
    if (!section || !strip || !cover) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;

    const coverImg = new window.Image();
    coverImg.decoding = "async";
    coverImg.src = "/images/brand/footprints-cover.png";
    coverImgRef.current = coverImg;

    /** Same math as CSS object-fit: cover + object-position: left center. */
    function objectFitCoverLeft(cw: number, ch: number) {
      const scale = Math.max(cw / SOURCE_W, ch / SOURCE_H);
      const dw = SOURCE_W * scale;
      const dh = SOURCE_H * scale;
      const ox = 0;
      const oy = (ch - dh) / 2;
      return { scale, dw, dh, ox, oy };
    }

    /**
     * Soft elliptical destination-out holes (no hard rect edges).
     * Feather grows with print size so seams stay invisible.
     */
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
        // Soft radial/elliptical feather — enlarge hole slightly past bbox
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
      // Desktop reduced-motion: show all prints. Mobile uses the poster strip.
      paintCover(PRINTS.length);
      gsap.set(strip, { autoAlpha: 1 });
      return;
    }

    gsap.set(strip, { autoAlpha: 0 });
    let revealed = 0;

    // Hide raw video prints until cover image is ready (avoids flash of all 7 dents)
    const sealUntilReady = () => {
      if (!cover) return;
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
    sealUntilReady();

    const onCoverLoad = () => paintCover(revealed);
    if (coverImg.complete) onCoverLoad();
    else coverImg.onload = onCoverLoad;

    const resize = () => {
      if (coverImg.complete) paintCover(revealed);
      else sealUntilReady();
    };
    window.addEventListener("resize", resize);

    const ctx = gsap.context(() => {
      // Entire strip fades/appears at once — not a downward grow
      ScrollTrigger.create({
        trigger: section,
        start: "top 82%",
        end: "top 62%",
        scrub: 0.3,
        onUpdate: (self) => {
          gsap.set(strip, { autoAlpha: self.progress });
        },
        onEnter: () => {
          void video?.play().catch(() => undefined);
        },
        onEnterBack: () => {
          void video?.play().catch(() => undefined);
        },
        onLeave: () => video?.pause(),
        onLeaveBack: () => video?.pause(),
      });

      // Prints imprint top→bottom only while scrolling the steps (cover sealed on enter)
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          // Hold cover closed for the first ~12% so enter shows clean sand
          const t = Math.max(0, (self.progress - 0.12) / 0.88);
          const count = Math.min(PRINTS.length, Math.floor(t * PRINTS.length + 0.001));
          if (count !== revealed) {
            revealed = count;
            paintCover(revealed);
          }
        },
        onRefresh: (self) => {
          const t = Math.max(0, (self.progress - 0.12) / 0.88);
          revealed = Math.min(PRINTS.length, Math.floor(t * PRINTS.length + 0.001));
          paintCover(revealed);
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
      { threshold: 0.05 },
    );
    io.observe(section);

    return () => {
      io.disconnect();
      window.removeEventListener("resize", resize);
      ctx.revert();
    };
  }, []);

  // Wide enough that object-fit:cover + object-left keeps prints (x~387–450) in view at 900vh.
  const stripWidth = "clamp(360px, 34vw, 520px)";

  return (
    <section
      ref={sectionRef}
      id="path-to-ownership"
      className="process-shoreline relative scroll-mt-24 bg-linen-deep/60"
      data-process-shoreline
    >
      <aside
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden lg:block"
        style={{ width: stripWidth }}
      >
        <div
          ref={stripRef}
          className="sticky top-0 h-[100svh] h-[100dvh] w-full overflow-hidden opacity-0"
        >
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover object-left"
            muted
            loop
            playsInline
            preload="metadata"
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

      {/* Mobile: static poster strip — crop to print column so dents read in the narrow band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[52px] overflow-hidden sm:w-[60px] lg:hidden"
      >
        <img
          src="/images/brand/shoreline-footprints-poster.webp"
          alt=""
          className="h-full w-[280px] max-w-none object-cover"
          style={{ objectPosition: "90% center" }}
        />
      </div>

      <div className="relative z-0 py-16 pr-5 md:py-20 md:pr-8 pl-[60px] sm:pl-[72px] lg:pl-[calc(clamp(360px,34vw,520px)+1.25rem)]">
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
