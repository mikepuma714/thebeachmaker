"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BuildingPlanLightbox } from "@/components/v3/BuildingPlanLightbox";
import { V3InteractiveEmbed } from "@/components/v3/V3InteractiveEmbed";
import { computeDepositClient, formatUsdClient } from "@/components/v3/v3Usd";
import { useInquiry } from "@/components/InquiryProvider";
import { SHOW_INVENTORY_COUNTS } from "@/data/v3Flags";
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
  { id: "why", label: "Why" },
  { id: "price", label: "Price" },
  { id: "available", label: "Available" },
  { id: "how-to-buy", label: "How to buy" },
  { id: "look-inside", label: "Look inside" },
] as const;

const TIER_LIST_PRICES: Record<Exclude<V3TierId, "penthouse">, number> = {
  standard: 837_583,
  premium: 1_898_593,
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

type IntroPhase =
  | "typewriter"
  | "brands"
  | "reasons-lead"
  | "reasons"
  | "scroll-cue"
  | "done";

export type V3HomeProps = {
  units: V3PublicUnit[];
  roomTypes: V3RoomTypeSummary[];
  tiers: V3TierSummary[];
  residencesLeft: number;
  projectionUrls: { suites: string; kingQueen: string };
  disclosure: string;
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
  const [showUnitsList, setShowUnitsList] = useState(false);
  const [visibleReasonCount, setVisibleReasonCount] = useState(reducedMotion ? 3 : 0);
  const unitsListRef = useRef<HTMLDivElement>(null);

  const finishIntro = useCallback(() => {
    setIntroPhase("done");
    setIntroSkipped(true);
    setTypewriterText("Welcome to The Beachmaker");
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
    if (introDone) root.style.setProperty("--concierge-bottom", "5.25rem");
    else root.style.removeProperty("--concierge-bottom");
    return () => {
      root.style.removeProperty("--concierge-bottom");
    };
  }, [introDone]);

  // Typewriter + intro timeline
  useEffect(() => {
    if (introPhase === "done" || reducedMotion) return;

    const full = "Welcome to The Beachmaker";
    if (introPhase === "typewriter") {
      let i = 0;
      const step = () => {
        i += 1;
        setTypewriterText(full.slice(0, i));
        if (i >= full.length) {
          window.setTimeout(() => setIntroPhase("brands"), 400);
        } else {
          window.setTimeout(step, 45);
        }
      };
      step();
      return;
    }

    const timers: number[] = [];
    if (introPhase === "brands") {
      timers.push(window.setTimeout(() => setIntroPhase("reasons-lead"), 2200));
    } else if (introPhase === "reasons-lead") {
      timers.push(window.setTimeout(() => setIntroPhase("reasons"), 1800));
    } else if (introPhase === "reasons") {
      timers.push(window.setTimeout(() => setIntroPhase("scroll-cue"), 3200));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [introPhase, reducedMotion]);

  useEffect(() => {
    if (introPhase !== "reasons" || reducedMotion) return;
    const timers = [
      window.setTimeout(() => setVisibleReasonCount(1), 200),
      window.setTimeout(() => setVisibleReasonCount(2), 700),
      window.setTimeout(() => setVisibleReasonCount(3), 1200),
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

  const unitsForRoom = useMemo(
    () =>
      activeRoomTypeId
        ? units.filter((u) => u.roomTypeId === activeRoomTypeId)
        : [],
    [units, activeRoomTypeId],
  );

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

  const handleTierSelect = (tierId: V3TierId) => {
    setSelectedTierId(tierId);
    setSelectedRoomTypeId(null);
    setShowUnitsList(false);
    window.setTimeout(() => scrollToId("available"), 80);
  };

  const handleShowRooms = () => {
    setShowUnitsList(true);
    window.setTimeout(() => {
      unitsListRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <div className="bg-linen text-ink">
      {/* Sticky top */}
      <header className="fixed inset-x-0 top-0 z-[60] border-b border-white/10 bg-bathysmal text-ivory">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 md:h-[3.25rem] md:px-6">
          <button
            type="button"
            onClick={() => scrollToId(introDone ? "why" : "intro")}
            className="font-serif text-lg tracking-tight md:text-xl"
          >
            Beachmaker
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

      {/* Intro */}
      {!introDone ? (
        <section
          id="intro"
          className="fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center bg-bathysmal px-6 text-center text-ivory"
        >
          <button
            type="button"
            onClick={finishIntro}
            className="absolute right-4 top-28 text-[10px] uppercase tracking-[0.2em] text-ivory/60 hover:text-ivory sm:top-16 md:right-8"
          >
            Skip
          </button>

          <div className="flex max-h-[calc(100dvh-8rem)] w-full max-w-lg flex-col items-center gap-6 overflow-y-auto py-4">
            <h1 className="font-serif text-3xl leading-tight sm:text-4xl md:text-5xl">
              {typewriterText}
              {introPhase === "typewriter" ? (
                <span className="motion-safe:animate-pulse" aria-hidden>
                  |
                </span>
              ) : null}
            </h1>

            {introPhase !== "typewriter" ? (
              <div className="space-y-3 motion-safe:animate-[fadeIn_0.8s_ease-out]">
                <p className="text-sm uppercase tracking-[0.22em] text-ivory/80 md:text-base">
                  Autograph Collection Hotel
                </p>
                <p className="text-sm uppercase tracking-[0.22em] text-ivory/80 md:text-base">
                  Marriott Branded Residences
                </p>
              </div>
            ) : null}

            {introPhase === "reasons-lead" ||
            introPhase === "reasons" ||
            introPhase === "scroll-cue" ? (
              <p className="max-w-md font-serif text-2xl motion-safe:animate-[fadeIn_0.6s_ease-out] md:text-3xl">
                Here are 3 reasons to buy a residence.
              </p>
            ) : null}

            {introPhase === "reasons" || introPhase === "scroll-cue" ? (
              <ul className="mx-auto w-full max-w-lg space-y-5 text-left text-sm leading-relaxed md:text-base">
                {REASONS.map((reason, i) => {
                  const visible =
                    introPhase === "scroll-cue" || visibleReasonCount > i || reducedMotion;
                  return (
                    <li
                      key={reason}
                      className={`transition-all duration-500 motion-reduce:opacity-100 ${
                        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                      }`}
                    >
                      {reason}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
          {introPhase === "scroll-cue" ? (
            <p className="mx-auto mt-8 max-w-sm text-sm text-ivory/85 motion-safe:animate-[fadeIn_0.6s_ease-out]">
              Now that should be enough. But if you need more, scroll down.
            </p>
          ) : null}

          {introPhase === "scroll-cue" ? (
            <a
              href="#why"
              onClick={(e) => {
                e.preventDefault();
                finishIntro();
                scrollToId("why");
              }}
              className="mt-12 flex flex-col items-center gap-2 text-ivory/50 motion-safe:animate-bounce"
              aria-label="Scroll to content"
            >
              <span className="h-8 w-px bg-ivory/40" />
            </a>
          ) : null}
        </section>
      ) : null}

      <div className={introDone ? "pb-20 md:pb-0" : "invisible h-0 overflow-hidden"}>
        {/* Why */}
        <section id="why" className="scroll-mt-28 sm:scroll-mt-16 border-b border-ink/10 px-5 pb-16 pt-24 md:px-8 md:pt-28">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">Three reasons to own</h2>
            <ul className="mt-8 space-y-5 text-sm leading-relaxed text-ink-soft md:text-base">
              {REASONS.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Price */}
        <section id="price" className="scroll-mt-28 sm:scroll-mt-16 bg-bathysmal px-5 py-16 text-ivory md:px-8 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-2xl font-serif text-3xl leading-snug md:text-4xl">
              The reasons to buy are simple. So is the pricing.
            </h2>
            <div className="mt-12 grid gap-4 md:grid-cols-3 md:gap-6">
              {tiers.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => handleTierSelect(tier.id)}
                  className={`group min-h-[11rem] border p-6 text-left transition-colors md:min-h-[12rem] md:p-8 ${
                    selectedTierId === tier.id
                      ? "border-ivory bg-bathysmal-mid"
                      : "border-white/20 bg-transparent hover:border-white/40"
                  }`}
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-ivory/70">
                    {tier.priceNote}
                  </p>
                  <p className="mt-4 font-serif text-3xl tabular-nums md:text-4xl">{tier.priceLabel}</p>
                  <p className="mt-3 font-serif text-xl md:text-2xl">{tier.title}</p>
                  {SHOW_INVENTORY_COUNTS ? (
                    <p
                      className="mt-4 text-sm text-ivory/80"
                      data-tier-available-count
                    >
                      {tier.availableCount} available
                    </p>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Available */}
        <section id="available" className="scroll-mt-28 sm:scroll-mt-16 px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">What&apos;s available</h2>
            <p className="mt-3 max-w-xl text-sm text-ink-soft">
              Choose a residence type in your tier, then pick a specific unit on the building plan.
            </p>

            <div
              id="room-types"
              className="mt-10 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Residence types"
            >
              {tierRoomTypes.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  role="tab"
                  aria-selected={activeRoomTypeId === rt.id}
                  onClick={() => {
                    setSelectedRoomTypeId(rt.id);
                    setShowUnitsList(false);
                    setSelectedUnit(null);
                  }}
                  className={`min-h-11 border px-4 py-2 text-[11px] uppercase tracking-[0.14em] ${
                    activeRoomTypeId === rt.id
                      ? "border-ink bg-ink text-ivory"
                      : "border-ink/20 text-ink"
                  }`}
                >
                  {rt.shortName}
                </button>
              ))}
            </div>

            {activeRoomType ? (
              <div className="mt-10 grid gap-8 lg:grid-cols-2">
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
                    <div className="relative mb-6 aspect-[4/3] bg-bathysmal/5">
                      <Image
                        src={activeRoomType.floorplan}
                        alt=""
                        fill
                        className="object-contain p-2"
                        sizes="(min-width: 1024px) 40vw, 100vw"
                      />
                    </div>
                  ) : null}
                  {activeRoomType.sleepsLabel ? (
                    <p className="text-sm text-ink">Sleeps up to {activeRoomType.sleeps}</p>
                  ) : null}
                  {activeRoomType.sampleAcSqft != null && activeRoomType.sampleTotalSqft != null ? (
                    <p className="mt-2 text-sm text-ink-soft">
                      {activeRoomType.sampleAcSqft.toLocaleString()} SF AC /{" "}
                      {activeRoomType.sampleTotalSqft.toLocaleString()} SF total
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleShowRooms}
                    className="mt-8 inline-flex min-h-11 items-center border border-ink bg-ink px-6 py-3 text-xs uppercase tracking-[0.16em] text-ivory hover:bg-bathysmal"
                  >
                    Show me the available {activeRoomType.shortName} rooms
                  </button>
                </div>
              </div>
            ) : null}

            {showUnitsList && unitsForRoom.length > 0 ? (
              <div ref={unitsListRef} className="mt-14 scroll-mt-24">
                <ul className="divide-y divide-ink/10 border border-ink/10">
                  {unitsForRoom.map((u) => (
                    <li key={u.unit} className="flex flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
                      <div>
                        <p className="font-serif text-xl text-ink">Residence {u.unit}</p>
                        <p className="mt-1 text-sm text-ink-soft">
                          Floor {u.floor} · {u.totalSqft.toLocaleString()} SF total · {u.priceLabel}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUnit(u);
                            setLightboxUnit(u);
                          }}
                          className="min-h-11 border border-ink/25 px-4 py-2 text-[11px] uppercase tracking-[0.14em] hover:bg-ink/5"
                        >
                          See on building plan
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>

        {/* How to buy */}
        <section
          id="how-to-buy"
          className="scroll-mt-28 sm:scroll-mt-16 border-t border-ink/10 bg-linen-deep/40 px-5 py-16 md:px-8 md:py-20"
        >
          <div className="mx-auto max-w-3xl">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">How buying works</h2>
            <p className="mt-3 text-sm text-ink-soft">
              {selectedUnit
                ? `Deposit schedule for Residence ${selectedUnit.unit} at ${selectedUnit.priceLabel}.`
                : `Illustrative deposit schedule at the ${selectedTierId} list price.`}
            </p>
            {deposit ? (
              <dl className="mt-10 space-y-6 border border-ink/15 bg-linen p-6 md:p-8">
                <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
                  <dt className="text-sm text-ink-soft">Due at signing</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {formatUsdClient(deposit.dueAtSigning)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
                  <dt className="text-sm text-ink-soft">
                    Top-up to 20% after 15-day review
                  </dt>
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

            <div className="mt-16">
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

        {/* Look inside */}
        <section id="look-inside" className="scroll-mt-28 sm:scroll-mt-16 bg-bathysmal px-5 py-16 text-ivory md:px-8 md:py-20">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-serif text-4xl md:text-5xl">Oh, and it&apos;s pretty.</h2>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {GALLERY_IMAGES.map((src, i) => (
                <div
                  key={src}
                  className={`relative overflow-hidden bg-bathysmal-mid ${
                    i === 0 ? "sm:col-span-2 sm:row-span-2 min-h-[240px]" : "aspect-[4/3]"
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

        {/* Comparison */}
        <section id="comparison" className="scroll-mt-28 sm:scroll-mt-16 px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-serif text-3xl text-ink md:text-4xl">Condo-hotel vs. timeshare</h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
              You receive a deed to your specific residence in fee simple — real property you can sell,
              finance, or pass on. The hotel operates it when you are not in residence.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <article className="border border-ink/15 p-6 md:p-8">
                <h3 className="font-serif text-2xl text-ink">The Beachmaker</h3>
                <ul className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft">
                  <li>Fee-simple deed to your unit, hotel-managed outside your stays.</li>
                  <li>Resort Residences: up to 90 personal-use days per year.</li>
                  <li>Private Penthouses: unlimited personal use and 30-day rentals where permitted.</li>
                  <li>Boutique Autograph Collection hotel on the Gulf in Madeira Beach.</li>
                </ul>
              </article>
              <article className="border border-ink/15 bg-linen-deep/30 p-6 md:p-8">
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

        {/* Close */}
        <section className="border-t border-ink/10 bg-bathysmal px-5 py-16 text-ivory md:px-8 md:py-20">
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
          <footer className="mx-auto mt-16 max-w-4xl space-y-4 border-t border-white/15 pt-10 text-[10px] leading-relaxed tracking-[0.04em] text-ivory/75 uppercase">
            {disclosureParagraphs.map((p) => (
              <p key={p.slice(0, 48)}>{p}</p>
            ))}
          </footer>
        </section>
      </div>

      {/* Mobile bottom bar */}
      {introDone ? (
      <div className="fixed inset-x-0 bottom-0 z-[55] border-t border-ink/15 bg-linen/95 p-3 backdrop-blur md:hidden">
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
        <BuildingPlanLightbox
          unit={lightboxUnit.unit}
          floor={lightboxUnit.floor}
          onClose={() => setLightboxUnit(null)}
        />
      ) : null}
    </div>
  );
}