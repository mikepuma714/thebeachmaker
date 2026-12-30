"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BuildingPlanLightbox } from "@/components/v3/BuildingPlanLightbox";
import { V3Faq } from "@/components/v3/V3Faq";
import { V3Guides } from "@/components/v3/V3Guides";
import { V3InteractiveEmbed } from "@/components/v3/V3InteractiveEmbed";
import { V3PhotoBreak } from "@/components/v3/V3PhotoBreak";
import { computeDepositClient, formatUsdClient } from "@/components/v3/v3Usd";
import { useInquiry } from "@/components/InquiryProvider";
import { SHOW_INVENTORY_COUNTS } from "@/data/v3Flags";
import type { Article } from "@/lib/articles";
import { TEXT_INSTANT_SMS_HREF } from "@/lib/site-contact";
import type {
  V3PublicUnit,
  V3RoomTypeSummary,
  V3TierId,
  V3TierSummary,
} from "@/lib/v3/types";

const REASONS = [
  "This is effortless ownership. You own it. The hotel expertly manages it.",
  "Millions of annual area visitors, steps from an award-winning beach, two resort pools and breathtaking event space drive demand.",
  "There are only 161 hotel residences and 10 private residences available.",
] as const;

const NAV_CHIPS = [
  { id: "price", label: "Price" },
  { id: "available", label: "Available" },
  { id: "how-to-buy", label: "How to buy" },
  { id: "look-inside", label: "Look inside" },
] as const;

const TIER_LIST_PRICES: Record<Exclude<V3TierId, "penthouse">, number> = {
  standard: 837_583,
  premium: 1_898_593,
};

const TIER_SWITCHER_LABELS: Record<V3TierId, string> = {
  standard: "$837,583 Suites",
  premium: "$1,898,593 Premium Suites",
  penthouse: "Private Penthouses",
};

const GALLERY_IMAGES = [
  "/images/exterior-gulf-side-pool-deck.webp",
  "/images/exterior-street-front.webp",
  "/images/exterior-gulf-side-sunset-hero.webp",
  "/images/exterior-front-arrival.webp",
  "/images/amenity-bom-bom-pool-bar.webp",
  "/images/exterior-pool-terrace-aerial.webp",
  "/images/amenity-cozina-restaurant-dusk.webp",
  "/images/amenity-lobby.webp",
] as const;

const PROJECTION_DISCLOSURE =
  "These are third-party projections prepared by Davidson Hospitality Group, the management company. They are not a guarantee of future results and are not representations of the developer.";

const UNIT_GRID_PREVIEW = 8;

type IntroPhase =
  | "typewriter"
  | "brands"
  | "reasons-lead"
  | "reasons"
  | "scroll-cue"
  | "done";

type UnitSort = "floor" | "price";

export type V3HomeProps = {
  units: V3PublicUnit[];
  roomTypes: V3RoomTypeSummary[];
  tiers: V3TierSummary[];
  residencesLeft: number;
  projectionUrls: { suites: string; kingQueen: string };
  disclosure: string;
  articles: Article[];
};

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function V3Home({
  units,
  roomTypes,
  tiers,
  residencesLeft,
  projectionUrls,
  disclosure,
  articles,
}: V3HomeProps) {
  const { openInquiry } = useInquiry();
  const reducedMotion = useReducedMotion();
  const [introPhase, setIntroPhase] = useState<IntroPhase>("typewriter");
  const [typewriterText, setTypewriterText] = useState("");
  const [introSkipped, setIntroSkipped] = useState(false);
  const introDone = introSkipped || reducedMotion;
  const [selectedTierId, setSelectedTierId] = useState<V3TierId>("standard");
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<V3RoomTypeSummary["id"] | null>(
    null,
  );
  const [selectedUnit, setSelectedUnit] = useState<V3PublicUnit | null>(null);
  const [lightboxUnit, setLightboxUnit] = useState<V3PublicUnit | null>(null);
  const [showAllUnits, setShowAllUnits] = useState(false);
  const [unitSort, setUnitSort] = useState<UnitSort>("floor");
  const [visibleReasonCount, setVisibleReasonCount] = useState(reducedMotion ? 3 : 0);
  const unitsListRef = useRef<HTMLDivElement>(null);

  const finishIntro = useCallback(() => {
    setIntroPhase("done");
    setIntroSkipped(true);
    setTypewriterText("Welcome to The Beachmaker");
    setVisibleReasonCount(3);
  }, []);

  useEffect(() => {
    if (introDone) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [introDone]);

  useEffect(() => {
    const root = document.documentElement;
    if (introDone) root.style.setProperty("--concierge-bottom", "8.25rem");
    else root.style.removeProperty("--concierge-bottom");
    return () => {
      root.style.removeProperty("--concierge-bottom");
    };
  }, [introDone]);

  useEffect(() => {
    if (introPhase === "done" || reducedMotion) return;

    const full = "Welcome to The Beachmaker";
    if (introPhase === "typewriter") {
      let i = 0;
      const step = () => {
        i += 1;
        setTypewriterText(full.slice(0, i));
        if (i >= full.length) {
          window.setTimeout(() => setIntroPhase("brands"), 500);
        } else {
          window.setTimeout(step, 42);
        }
      };
      step();
      return;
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
  }, [introPhase, reducedMotion]);

  useEffect(() => {
    if (introPhase !== "reasons" || reducedMotion) return;
    const timers = [
      window.setTimeout(() => setVisibleReasonCount(1), 180),
      window.setTimeout(() => setVisibleReasonCount(2), 900),
      window.setTimeout(() => setVisibleReasonCount(3), 1700),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [introPhase, reducedMotion]);

  useEffect(() => {
    if (introDone || introPhase !== "scroll-cue") return;
    const onScrollIntent = () => finishIntro();
    window.addEventListener("wheel", onScrollIntent, { passive: true });
    window.addEventListener("touchmove", onScrollIntent, { passive: true });
    return () => {
      window.removeEventListener("wheel", onScrollIntent);
      window.removeEventListener("touchmove", onScrollIntent);
    };
  }, [introDone, introPhase, finishIntro]);

  const tierRoomTypes = useMemo(
    () => roomTypes.filter((rt) => rt.tierId === selectedTierId && rt.availableCount > 0),
    [roomTypes, selectedTierId],
  );

  const activeRoomTypeId =
    selectedRoomTypeId && tierRoomTypes.some((r) => r.id === selectedRoomTypeId)
      ? selectedRoomTypeId
      : tierRoomTypes[0]?.id ?? null;

  const activeRoomType = tierRoomTypes.find((r) => r.id === activeRoomTypeId) ?? null;
  const activeTier = tiers.find((t) => t.id === selectedTierId) ?? null;

  const unitsForRoom = useMemo(() => {
    if (!activeRoomTypeId) return [];
    const list = units.filter((u) => u.roomTypeId === activeRoomTypeId);
    const sorted = [...list];
    if (unitSort === "price") {
      sorted.sort((a, b) => a.price - b.price || a.floor - b.floor || a.unit.localeCompare(b.unit));
    } else {
      sorted.sort((a, b) => a.floor - b.floor || a.unit.localeCompare(b.unit, undefined, { numeric: true }));
    }
    return sorted;
  }, [units, activeRoomTypeId, unitSort]);

  const visibleUnits = showAllUnits ? unitsForRoom : unitsForRoom.slice(0, UNIT_GRID_PREVIEW);
  const hasMoreUnits = unitsForRoom.length > UNIT_GRID_PREVIEW;

  const depositPrice = useMemo(() => {
    if (selectedUnit) return selectedUnit.price;
    if (selectedTierId === "penthouse") {
      const ph = units.filter((u) => u.tierId === "penthouse").map((u) => u.price);
      return ph.length ? Math.min(...ph) : 0;
    }
    return TIER_LIST_PRICES[selectedTierId];
  }, [selectedUnit, selectedTierId, units]);

  const deposit = useMemo(() => {
    if (selectedUnit) return selectedUnit.deposit;
    if (depositPrice <= 0) return null;
    return computeDepositClient(depositPrice);
  }, [selectedUnit, depositPrice]);

  const disclosureParagraphs = useMemo(
    () => disclosure.split(/\n\n+/).filter(Boolean),
    [disclosure],
  );

  const selectTier = (tierId: V3TierId) => {
    setSelectedTierId(tierId);
    setSelectedRoomTypeId(null);
    setShowAllUnits(false);
    setSelectedUnit(null);
  };

  const exploreTier = (tierId: V3TierId) => {
    selectTier(tierId);
    window.setTimeout(() => scrollToId("available"), 80);
  };

  const selectRoomType = (roomTypeId: V3RoomTypeSummary["id"]) => {
    setSelectedRoomTypeId(roomTypeId);
    setShowAllUnits(false);
    setSelectedUnit(null);
  };

  const openUnitPlan = (u: V3PublicUnit) => {
    setSelectedUnit(u);
    setLightboxUnit(u);
  };

  return (
    <div className="bg-linen text-ink">
      <header className="fixed inset-x-0 top-0 z-[60] border-b border-white/10 bg-bathysmal text-ivory">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 md:h-[3.5rem] md:px-6">
          <button
            type="button"
            onClick={() => scrollToId(introDone ? "price" : "intro")}
            className="flex min-w-0 items-center gap-2 sm:gap-3"
            aria-label="The Beachmaker home"
          >
            <Image
              src="/images/brand/emblem-gold.svg"
              alt=""
              width={36}
              height={42}
              unoptimized
              className="h-7 w-auto shrink-0 sm:h-9"
            />
            <span className="min-w-0 text-left">
              <span className="block whitespace-nowrap font-serif text-[11px] tracking-[0.1em] sm:text-[15px] sm:tracking-[0.14em]">
                THE BEACHMAKER
              </span>
              <span className="mt-0.5 hidden text-[9px] uppercase tracking-[0.22em] text-ivory/70 sm:block">
                Madeira Beach
              </span>
            </span>
          </button>
          <div className="flex items-center gap-2 md:gap-4">
            {SHOW_INVENTORY_COUNTS ? (
              <p
                className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-ivory/85 sm:text-[11px]"
                data-inventory-counter
              >
                <span className="tabular-nums">{residencesLeft}</span> of 161 left
              </p>
            ) : null}
            <nav className="hidden items-center gap-1 sm:flex" aria-label="Page sections">
              {NAV_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    if (!introDone) finishIntro();
                    window.setTimeout(() => scrollToId(chip.id), 40);
                  }}
                  className="rounded-sm px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-ivory/90 hover:bg-white/10"
                >
                  {chip.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
        <nav
          className="flex justify-between gap-0.5 overflow-x-auto border-t border-white/10 px-2 py-2 sm:hidden"
          aria-label="Page sections"
        >
          {NAV_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                if (!introDone) finishIntro();
                window.setTimeout(() => scrollToId(chip.id), 40);
              }}
              className="shrink-0 rounded-sm px-1.5 py-1.5 text-[9px] uppercase tracking-[0.08em] text-ivory/90 hover:bg-white/10"
            >
              {chip.label}
            </button>
          ))}
        </nav>
      </header>

      {!introDone ? (
        <section
          id="intro"
          className="fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center bg-bathysmal px-5 pt-28 text-center text-ivory sm:px-8 sm:pt-24"
          data-intro-phase={introPhase}
        >
          <button
            type="button"
            onClick={finishIntro}
            className="absolute right-4 top-[7.25rem] z-[65] text-[11px] uppercase tracking-[0.22em] text-ivory/55 hover:text-ivory sm:right-8 sm:top-20"
          >
            Skip
          </button>

          <div
            className={`flex w-full max-w-4xl flex-col items-center justify-center overflow-y-auto py-4 ${
              introPhase === "reasons" || introPhase === "scroll-cue"
                ? "gap-5 sm:gap-6"
                : "gap-8 sm:gap-10"
            }`}
          >
            {introPhase === "typewriter" || introPhase === "brands" ? (
              <h1 className="max-w-[16ch] font-serif text-[2.5rem] leading-[1.05] tracking-tight sm:text-6xl md:text-7xl lg:text-[5.75rem]">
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

            {introPhase === "reasons-lead" ||
            introPhase === "reasons" ||
            introPhase === "scroll-cue" ? (
              <p className="max-w-2xl font-serif text-[1.75rem] leading-snug motion-safe:animate-[fadeIn_0.7s_ease-out] sm:text-4xl md:text-5xl">
                Here are 3 reasons to buy a residence.
              </p>
            ) : null}

            {introPhase === "reasons" || introPhase === "scroll-cue" ? (
              <ol className="mx-auto w-full max-w-2xl space-y-5 text-left sm:space-y-7">
                {REASONS.map((reason, i) => {
                  const visible =
                    introPhase === "scroll-cue" || visibleReasonCount > i || reducedMotion;
                  return (
                    <li
                      key={reason}
                      className={`grid grid-cols-[2.75rem_1fr] items-start gap-x-4 sm:grid-cols-[3.5rem_1fr] sm:gap-x-5 ${
                        visible
                          ? "motion-safe:animate-[dropIn_0.55s_ease-out] motion-reduce:opacity-100"
                          : "invisible opacity-0"
                      }`}
                    >
                      <span className="font-serif text-4xl leading-none text-goldsands sm:text-5xl md:text-[3.75rem]">
                        {i + 1}
                      </span>
                      <p className="pt-[0.2em] text-[17px] leading-snug text-ivory/90 md:text-[22px] md:leading-snug">
                        {reason}
                      </p>
                    </li>
                  );
                })}
              </ol>
            ) : null}

            {introPhase === "scroll-cue" ? (
              <div className="mt-1 flex flex-col items-center gap-5 motion-safe:animate-[fadeIn_0.7s_ease-out]">
                <p className="max-w-md text-base text-ivory/85 sm:text-lg">
                  Now that should be enough. But if you need more, scroll down.
                </p>
                <a
                  href="#price"
                  onClick={(e) => {
                    e.preventDefault();
                    finishIntro();
                    scrollToId("price");
                  }}
                  className="flex flex-col items-center gap-2 text-ivory/45 motion-safe:animate-bounce"
                  aria-label="Scroll to content"
                >
                  <span className="h-9 w-px bg-ivory/40" />
                </a>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className={introDone ? "pb-24 md:pb-0" : "invisible h-0 overflow-hidden"}>
        <V3PhotoBreak
          src="/images/v3/photo-break-pool-sunset-hires.webp"
          objectPosition="58% 52%"
          objectPositionMobile="62% 48%"
          height="band"
          intensity={2}
          mediaScale={1}
          sizes="(max-width: 767px) 1200px, 1600px"
          quality={90}
          className="mt-0"
        />

        <section id="price" className="scroll-mt-28 bg-bathysmal px-5 pb-16 pt-24 text-ivory sm:scroll-mt-20 md:px-8 md:pb-20 md:pt-28">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-2xl font-serif text-3xl leading-snug md:text-4xl" data-v3-heading>
              The reasons to buy are simple. So is the pricing.
            </h2>
            <div className="mt-12 grid gap-4 md:grid-cols-3 md:gap-6" data-pricing-cards>
              {tiers.map((tier) => (
                <article
                  key={tier.id}
                  className="flex min-h-[11rem] flex-col border border-white/20 bg-transparent p-6 md:min-h-[13rem] md:p-8"
                  data-pricing-card={tier.id}
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-ivory/70">
                    {tier.priceNote}
                  </p>
                  <p className="mt-4 font-serif text-3xl tabular-nums md:text-4xl">{tier.priceLabel}</p>
                  <p className="mt-3 font-serif text-xl md:text-2xl">{tier.title}</p>
                  {SHOW_INVENTORY_COUNTS ? (
                    <p className="mt-4 text-sm text-ivory/80" data-tier-available-count>
                      {tier.availableCount} available
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => exploreTier(tier.id)}
                    className="mt-8 inline-flex min-h-11 w-full items-center justify-center border border-ivory/45 px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-ivory transition-colors hover:border-ivory hover:bg-ivory/10 md:mt-auto md:pt-8"
                    data-explore-available={tier.id}
                  >
                    Explore What&apos;s Available
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="available" className="scroll-mt-28 px-5 py-16 sm:scroll-mt-20 md:px-8 md:py-20" data-v3-gutter>
          <div className="mx-auto max-w-6xl">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">What&apos;s available</h2>
            <p className="mt-3 max-w-xl text-sm text-ink-soft">
              Switch tiers and room types here, then pick a specific unit on the building plan.
            </p>

            <div
              className="mt-10 flex flex-col gap-2 sm:flex-row sm:flex-wrap"
              role="tablist"
              aria-label="Pricing tiers"
              data-tier-switcher
            >
              {tiers.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedTierId === tier.id}
                  onClick={() => selectTier(tier.id)}
                  className={`min-h-11 border px-4 py-2.5 text-left text-[11px] uppercase tracking-[0.14em] sm:text-center ${
                    selectedTierId === tier.id
                      ? "border-ink bg-ink text-ivory"
                      : "border-ink/20 text-ink hover:border-ink/45"
                  }`}
                  data-tier-tab={tier.id}
                >
                  {TIER_SWITCHER_LABELS[tier.id]}
                </button>
              ))}
            </div>

            <div
              id="room-types"
              className="mt-4 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Room types"
              data-room-type-switcher
            >
              {tierRoomTypes.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  role="tab"
                  aria-selected={activeRoomTypeId === rt.id}
                  onClick={() => selectRoomType(rt.id)}
                  className={`min-h-11 border px-4 py-2 text-[11px] uppercase tracking-[0.14em] ${
                    activeRoomTypeId === rt.id
                      ? "border-bronze bg-bronze text-ivory"
                      : "border-ink/20 text-ink hover:border-ink/45"
                  }`}
                  data-room-type-tab={rt.id}
                >
                  {rt.shortName}
                </button>
              ))}
            </div>

            {activeTier && activeRoomType ? (
              <p className="mt-6 text-sm text-ink" data-available-context>
                Showing{" "}
                <span className="font-medium">{activeTier.title}</span>
                <span className="text-ink-soft"> · </span>
                <span className="font-medium">{activeRoomType.shortName}</span>
                {activeRoomType.sleepsLabel ? (
                  <span className="text-ink-soft"> · {activeRoomType.sleepsLabel}</span>
                ) : null}
              </p>
            ) : null}

            {activeRoomType ? (
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="relative aspect-[4/3] overflow-hidden bg-bathysmal/5">
                  <Image
                    src={activeRoomType.heroImage}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 45vw, 100vw"
                  />
                </div>
                <div>
                  {activeRoomType.floorplan ? (
                    <div className="relative mb-6 aspect-[4/3] overflow-hidden bg-linen-deep">
                      <Image
                        src={activeRoomType.floorplan}
                        alt=""
                        fill
                        className="object-contain p-3 mix-blend-multiply"
                        sizes="(min-width: 1024px) 40vw, 100vw"
                      />
                    </div>
                  ) : null}
                  {activeRoomType.sleepsLabel ? (
                    <p className="text-sm text-ink">{activeRoomType.sleepsLabel}</p>
                  ) : null}
                  {activeRoomType.sampleAcSqft != null && activeRoomType.sampleTotalSqft != null ? (
                    <p className="mt-2 text-sm text-ink-soft">
                      {activeRoomType.sampleAcSqft.toLocaleString()} SF AC /{" "}
                      {activeRoomType.sampleTotalSqft.toLocaleString()} SF total
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {unitsForRoom.length > 0 && activeRoomType ? (
              <div ref={unitsListRef} className="mt-14 scroll-mt-28" data-unit-grid>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-serif text-2xl text-ink">{activeRoomType.shortName} residences</h3>
                    <p className="mt-1 text-sm text-ink-soft">
                      Select a unit to see it on the building plan.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sort units">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-ink-soft">Sort</span>
                    <button
                      type="button"
                      onClick={() => setUnitSort("floor")}
                      className={`min-h-10 border px-3 text-[11px] uppercase tracking-[0.12em] ${
                        unitSort === "floor" ? "border-ink bg-ink text-ivory" : "border-ink/20"
                      }`}
                    >
                      Floor
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnitSort("price")}
                      className={`min-h-10 border px-3 text-[11px] uppercase tracking-[0.12em] ${
                        unitSort === "price" ? "border-ink bg-ink text-ivory" : "border-ink/20"
                      }`}
                    >
                      Price
                    </button>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {visibleUnits.map((u) => (
                    <article
                      key={u.unit}
                      className="flex flex-col overflow-hidden border border-ink/15 bg-linen"
                      data-unit-card={u.unit}
                    >
                      <div className="relative aspect-[5/3] bg-linen-deep">
                        <Image
                          src={activeRoomType.floorplan ?? activeRoomType.heroImage}
                          alt=""
                          fill
                          className={
                            activeRoomType.floorplan
                              ? "object-contain p-2 mix-blend-multiply"
                              : "object-cover"
                          }
                          sizes="(min-width: 1280px) 20vw, (min-width: 640px) 40vw, 100vw"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="font-serif text-xl text-ink">Residence {u.unit}</p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                          Floor {u.floor} · {u.totalSqft.toLocaleString()} SF
                          {u.sleeps != null ? ` · Sleeps ${u.sleeps}` : ""}
                        </p>
                        <p className="mt-2 font-medium tabular-nums text-ink">{u.priceLabel}</p>
                        <button
                          type="button"
                          onClick={() => openUnitPlan(u)}
                          className="mt-4 min-h-10 border border-ink/25 px-3 text-[10px] uppercase tracking-[0.14em] hover:bg-ink hover:text-ivory"
                        >
                          See on building plan
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {hasMoreUnits && !showAllUnits ? (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllUnits(true)}
                      className="min-h-11 border border-ink px-6 text-xs uppercase tracking-[0.16em] hover:bg-ink hover:text-ivory"
                    >
                      Show all {unitsForRoom.length} {activeRoomType.shortName}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>

        <V3PhotoBreak
          src="/images/v3/photo-break-suite-bedroom.webp"
          objectPosition="50% 42%"
        />

        <section
          id="how-to-buy"
          data-v3-gutter
          className="scroll-mt-28 border-t border-ink/10 bg-linen-deep/40 px-5 py-16 sm:scroll-mt-20 md:px-8 md:py-20"
        >
          <div className="mx-auto max-w-3xl">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">How buying works</h2>
            <p className="mt-3 text-sm text-ink-soft">
              {selectedUnit
                ? `Deposit schedule for Residence ${selectedUnit.unit} at ${selectedUnit.priceLabel}.`
                : `Illustrative deposit schedule at the ${selectedTierId} list price.`}
            </p>
            {deposit ? (
              <dl className="mt-10 space-y-6 border border-ink/15 bg-linen p-6 md:p-8" data-buying-math>
                <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
                  <dt className="text-sm text-ink-soft">Due at signing</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {formatUsdClient(deposit.dueAtSigning)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
                  <dt className="text-sm text-ink-soft">Top-up to 20% after 15-day review</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {formatUsdClient(deposit.additionalAfter15DayReview)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
                  <dt className="text-sm text-ink-soft">20% total deposit</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {formatUsdClient(deposit.totalDeposit20Pct)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-sm text-ink-soft">Due at closing (80%)</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {formatUsdClient(deposit.dueAtClosing80Pct)}
                  </dd>
                </div>
              </dl>
            ) : null}

            <div className="mt-16" data-projections>
              <h3 className="font-serif text-2xl text-ink">Third-party projections</h3>
              <p className="mt-3 text-sm text-ink-soft">
                Review prepared materials from the hotel management company — not promises of returns.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={projectionUrls.suites}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center border border-ink px-5 py-3 text-xs uppercase tracking-[0.16em] hover:bg-ink hover:text-ivory"
                >
                  Show me the 3rd party projections — suites
                </a>
                <a
                  href={projectionUrls.kingQueen}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center border border-ink/30 px-5 py-3 text-xs uppercase tracking-[0.16em] hover:bg-ink/5"
                >
                  King &amp; Queen overview
                </a>
              </div>
              <p className="mt-6 text-[11px] leading-relaxed text-ink-soft">{PROJECTION_DISCLOSURE}</p>
            </div>
          </div>
        </section>

        <section id="look-inside" data-v3-gutter className="scroll-mt-28 bg-bathysmal px-5 py-16 text-ivory sm:scroll-mt-20 md:px-8 md:py-20">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-serif text-4xl md:text-5xl">Oh, and it&apos;s pretty.</h2>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-gallery>
              {GALLERY_IMAGES.map((src, i) => (
                <div
                  key={src}
                  className={`relative overflow-hidden bg-bathysmal-mid ${
                    i === 0 ? "min-h-[240px] sm:col-span-2 sm:row-span-2" : "aspect-[4/3]"
                  }`}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    className="object-cover"
                    sizes={
                      i === 0
                        ? "(min-width: 1024px) 50vw, 100vw"
                        : "(min-width: 1024px) 25vw, 50vw"
                    }
                  />
                </div>
              ))}
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <V3InteractiveEmbed id="63028" />
              <V3InteractiveEmbed id="63019" />
            </div>
          </div>
        </section>

        <section id="comparison" data-v3-gutter className="scroll-mt-28 px-5 py-16 sm:scroll-mt-20 md:px-8 md:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">Condo-hotel vs. timeshare</h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
              You receive a deed to your specific residence in fee simple — real property you can sell,
              finance, or pass on. The hotel operates it when you are not in residence.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <article data-v3-gutter className="border border-ink/15 p-6 md:p-8">
                <h3 className="font-serif text-2xl text-ink">The Beachmaker</h3>
                <ul className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft">
                  <li>Fee-simple deed to your unit, hotel-managed outside your stays.</li>
                  <li>Resort Residences: up to 90 personal-use days per year.</li>
                  <li>Private Penthouses: unlimited personal use and 30-day rentals where permitted.</li>
                  <li>Boutique Autograph Collection hotel on the Gulf in Madeira Beach.</li>
                </ul>
              </article>
              <article data-v3-gutter className="border border-ink/15 bg-linen-deep/30 p-6 md:p-8">
                <h3 className="font-serif text-2xl text-ink">Typical timeshare</h3>
                <ul className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft">
                  <li>Use rights through points or fixed weeks — not a deed to a specific home.</li>
                  <li>Availability tied to exchange rules, seasons, and inventory.</li>
                  <li>Weak resale market; not designed as fee-simple real estate equity.</li>
                  <li>Club fees and assessments instead of condominium ownership.</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <V3PhotoBreak
          src="/images/v3/photo-break-beach-gulf.webp"
          objectPosition="50% 40%"
        />

        <V3Faq projectionUrls={projectionUrls} />

        <V3Guides articles={articles} />

        <section data-v3-gutter className="border-t border-ink/10 bg-bathysmal px-5 py-16 text-ivory md:px-8 md:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-3xl md:text-4xl">Talk with us</h2>
            <p className="mt-4 text-sm text-ivory/85">
              Questions on availability, deposits, or which tier fits you — we will answer directly.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={TEXT_INSTANT_SMS_HREF}
                className="inline-flex min-h-12 w-full max-w-xs items-center justify-center border border-ivory/40 px-8 text-xs uppercase tracking-[0.18em] hover:bg-white/10 sm:w-auto"
              >
                Text Mike
              </a>
              <button
                type="button"
                onClick={() => openInquiry()}
                className="inline-flex min-h-12 w-full max-w-xs items-center justify-center bg-ivory px-8 text-xs uppercase tracking-[0.18em] text-bathysmal hover:bg-linen sm:w-auto"
              >
                Reserve / Inquire
              </button>
            </div>
          </div>
          <footer className="mx-auto mt-16 max-w-4xl space-y-6 border-t border-white/15 pt-10 text-[10px] uppercase leading-relaxed tracking-[0.04em] text-ivory/75">
            <p>
              <Link
                href="/insights"
                className="tracking-[0.18em] text-ivory/55 transition-colors hover:text-ivory"
              >
                Guides
              </Link>
            </p>
            {disclosureParagraphs.map((p) => (
              <p key={p.slice(0, 48)}>{p}</p>
            ))}
          </footer>
        </section>
      </div>

      {introDone ? (
        <div
          className="fixed inset-x-0 bottom-0 z-[72] border-t border-ink/15 bg-linen/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
          data-mobile-cta
        >
          <div className="mx-auto flex max-w-lg gap-2">
            <a
              href={TEXT_INSTANT_SMS_HREF}
              className="flex min-h-11 flex-1 items-center justify-center border border-ink text-xs uppercase tracking-[0.14em]"
            >
              Text Mike
            </a>
            <button
              type="button"
              onClick={() => openInquiry()}
              className="flex min-h-11 flex-1 items-center justify-center bg-ink text-xs uppercase tracking-[0.14em] text-ivory"
            >
              Reserve
            </button>
          </div>
        </div>
      ) : null}

      {lightboxUnit ? (
        <BuildingPlanLightbox unit={lightboxUnit} onClose={() => setLightboxUnit(null)} />
      ) : null}
    </div>
  );
}
