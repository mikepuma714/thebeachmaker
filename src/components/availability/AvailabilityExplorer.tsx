"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { BuildingPlanLightbox } from "@/components/availability/BuildingPlanLightbox";
import { SectionHeading } from "@/components/SectionHeading";
import type {
  PublicUnit,
  RoomTypeId,
  RoomTypeSummary,
  TierId,
  TierSummary,
} from "@/lib/availability/types";

type UnitSort = "floor" | "sqft" | "price";

type Props = {
  units: PublicUnit[];
  roomTypes: RoomTypeSummary[];
  tiers: TierSummary[];
  projectionUrls: { suites: string; kingQueen: string };
  initialTierId?: TierId;
};

const TIER_ORDER: TierId[] = ["standard", "premium", "penthouse"];

function scrollToAvailable() {
  document.getElementById("available")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function tierLabel(tier: TierSummary | undefined): string {
  return tier?.title ?? "Residences";
}

export function AvailabilityExplorer({
  units,
  roomTypes,
  tiers,
  projectionUrls,
  initialTierId = "standard",
}: Props) {
  const [selectedTierId, setSelectedTierId] = useState<TierId>(initialTierId);
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<RoomTypeId | null>(null);
  const [unitSort, setUnitSort] = useState<UnitSort>("floor");
  const [lightboxUnit, setLightboxUnit] = useState<PublicUnit | null>(null);

  const tierById = useMemo(() => {
    const map = new Map<TierId, TierSummary>();
    for (const tier of tiers) map.set(tier.id, tier);
    return map;
  }, [tiers]);

  const activeTier = tierById.get(selectedTierId);

  const roomTypesForTier = useMemo(() => {
    const ids = activeTier?.roomTypeIds ?? [];
    return ids
      .map((id) => roomTypes.find((rt) => rt.id === id))
      .filter((rt): rt is RoomTypeSummary => Boolean(rt));
  }, [activeTier, roomTypes]);

  const activeRoomTypeId =
    selectedRoomTypeId && roomTypesForTier.some((r) => r.id === selectedRoomTypeId)
      ? selectedRoomTypeId
      : (roomTypesForTier[0]?.id ?? null);

  const activeRoomType = roomTypesForTier.find((r) => r.id === activeRoomTypeId) ?? null;

  useEffect(() => {
    if (selectedRoomTypeId && !roomTypesForTier.some((r) => r.id === selectedRoomTypeId)) {
      setSelectedRoomTypeId(null);
    }
  }, [selectedRoomTypeId, roomTypesForTier]);

  const unitsForRoom = useMemo(() => {
    if (!activeRoomTypeId) return [];
    const list = units.filter((u) => u.roomTypeId === activeRoomTypeId);
    const sorted = [...list];
    if (unitSort === "price") {
      sorted.sort((a, b) => a.price - b.price || a.floor - b.floor || a.unit.localeCompare(b.unit));
    } else if (unitSort === "sqft") {
      sorted.sort(
        (a, b) =>
          b.totalSqft - a.totalSqft || a.floor - b.floor || a.unit.localeCompare(b.unit, undefined, { numeric: true }),
      );
    } else {
      sorted.sort(
        (a, b) => a.floor - b.floor || a.unit.localeCompare(b.unit, undefined, { numeric: true }),
      );
    }
    return sorted;
  }, [units, activeRoomTypeId, unitSort]);

  const exploreTier = (tierId: TierId) => {
    setSelectedTierId(tierId);
    setSelectedRoomTypeId(null);
    window.setTimeout(() => scrollToAvailable(), 60);
  };

  const switchTier = (tierId: TierId) => {
    setSelectedTierId(tierId);
    setSelectedRoomTypeId(null);
  };

  return (
    <>
      <section id="price" className="scroll-mt-24 bg-bathysmal text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <SectionHeading
            tone="dark"
            eyebrow="Pricing"
            title="Clear tiers."
            italic="Then explore what's available."
            body="Three Residence collections — choose a tier, then review live available units, floor plans, and building placement below."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3 md:gap-6" data-pricing-cards>
            {TIER_ORDER.map((id) => {
              const tier = tierById.get(id);
              if (!tier) return null;
              return (
                <article
                  key={tier.id}
                  className="flex min-h-[16rem] flex-col border border-white/20 bg-bathysmal-mid/40 p-6 md:min-h-[18rem] md:p-8"
                  data-pricing-card={tier.id}
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-ivory/65">
                    {tier.priceNote}
                  </p>
                  <p className="mt-5 font-serif text-3xl tabular-nums text-ivory md:text-4xl">
                    {tier.priceLabel}
                  </p>
                  <h3 className="mt-4 font-serif text-xl leading-snug text-ivory md:text-2xl">
                    {tier.title}
                  </h3>
                  <div className="mt-auto pt-8">
                    <button
                      type="button"
                      onClick={() => exploreTier(tier.id)}
                      className="cta-gold inline-flex min-h-11 w-full items-center justify-center px-5 py-3 text-xs uppercase tracking-[0.16em]"
                    >
                      Explore What&apos;s Available
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="available" className="scroll-mt-24 bg-linen px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Availability"
            title="What's available"
            italic={tierLabel(activeTier)}
            body="Switch tiers and room types here, then select any Residence to view its building placement, floor plan, deposit schedule, and projections."
          />

          <div
            className="mt-10 border border-ink/10 bg-[#E7E0D0]/55 p-4 md:p-5"
            data-availability-switcher
          >
            <p className="text-[11px] uppercase tracking-[0.18em] text-bronze">Currently viewing</p>
            <p className="mt-2 font-serif text-2xl text-ink md:text-3xl">
              {activeRoomType?.shortName ?? tierLabel(activeTier)}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {tierLabel(activeTier)}
              {activeRoomType?.sleepsLabel ? ` · ${activeRoomType.sleepsLabel}` : ""}
            </p>

            <div className="mt-6" role="tablist" aria-label="Pricing tiers">
              <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-ink-soft">Tier</p>
              <div className="flex flex-wrap gap-2">
                {TIER_ORDER.map((id) => {
                  const tier = tierById.get(id);
                  if (!tier) return null;
                  const active = selectedTierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchTier(tier.id)}
                      className={`min-h-11 border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                        active
                          ? "border-ink bg-ink text-ivory"
                          : "border-ink/20 bg-linen/70 text-ink hover:border-bronze"
                      }`}
                    >
                      {tier.id === "standard"
                        ? "King / DQ / Cabana"
                        : tier.id === "premium"
                          ? "Premium Suites"
                          : "Penthouses"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5" role="tablist" aria-label="Room types">
              <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-ink-soft">Room type</p>
              <div className="flex flex-wrap gap-2">
                {roomTypesForTier.map((rt) => {
                  const active = activeRoomTypeId === rt.id;
                  return (
                    <button
                      key={rt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedRoomTypeId(rt.id)}
                      className={`min-h-11 border px-4 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                        active
                          ? "border-bronze bg-bronze text-ivory"
                          : "border-ink/15 bg-linen text-ink hover:border-bronze"
                      }`}
                    >
                      {rt.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {activeRoomType ? (
            <div className="mt-12 grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
              <div>
                {activeRoomType.floorplan ? (
                  <div
                    className="relative aspect-[4/3] overflow-hidden border border-ink/10"
                    style={{ background: "#E7E0D0" }}
                    data-room-floorplan
                  >
                    <Image
                      src={activeRoomType.floorplan}
                      alt=""
                      fill
                      className="object-contain p-4 mix-blend-multiply"
                      sizes="(min-width: 1024px) 40vw, 100vw"
                    />
                  </div>
                ) : (
                  <div className="relative aspect-[4/3] overflow-hidden bg-bathysmal">
                    <Image
                      src={activeRoomType.heroImage}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 40vw, 100vw"
                    />
                  </div>
                )}
                {activeRoomType.sleepsLabel ? (
                  <p className="mt-4 inline-block border border-bronze/40 bg-[#E7E0D0] px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-ink">
                    {activeRoomType.sleepsLabel}
                  </p>
                ) : null}
                {activeRoomType.sampleAcSqft != null && activeRoomType.sampleTotalSqft != null ? (
                  <p className="mt-3 text-sm text-ink-soft">
                    {activeRoomType.sampleAcSqft.toLocaleString()} SF AC /{" "}
                    {activeRoomType.sampleTotalSqft.toLocaleString()} SF total
                  </p>
                ) : null}
              </div>

              <div data-unit-grid>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="min-w-0">
                    <h3 className="font-serif text-2xl text-ink md:text-3xl">
                      {activeRoomType.shortName}
                    </h3>
                    <p className="mt-1 text-sm text-ink-soft">
                      Select a unit to see it on the building plan, deposit math, and projections.
                    </p>
                  </div>
                  <div
                    className="flex shrink-0 flex-nowrap items-center gap-2 whitespace-nowrap"
                    role="group"
                    aria-label="Sort units"
                  >
                    <span className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-ink-soft">
                      Sort
                    </span>
                    {(
                      [
                        ["floor", "Floor"],
                        ["sqft", "Sq Ft"],
                        ["price", "Price"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setUnitSort(id)}
                        className={`min-h-10 shrink-0 whitespace-nowrap border px-3 text-[11px] uppercase tracking-[0.12em] ${
                          unitSort === id
                            ? "border-ink bg-ink text-ivory"
                            : "border-ink/20 text-ink hover:border-bronze"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {unitsForRoom.length === 0 ? (
                  <p className="mt-8 border border-ink/10 bg-[#E7E0D0]/40 px-5 py-6 text-sm text-ink-soft">
                    No active units for this room type right now. Switch room type above or inquire for
                    the latest availability.
                  </p>
                ) : (
                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {unitsForRoom.map((u) => (
                      <article
                        key={u.unit}
                        className="flex flex-col border border-ink/15 bg-linen"
                        data-unit-card={u.unit}
                      >
                        <div
                          className="relative aspect-[5/3] border-b border-ink/10"
                          style={{ background: "#E7E0D0" }}
                        >
                          <Image
                            src={activeRoomType.floorplan ?? activeRoomType.heroImage}
                            alt=""
                            fill
                            className={
                              activeRoomType.floorplan
                                ? "object-contain p-3 mix-blend-multiply"
                                : "object-cover"
                            }
                            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 40vw, 100vw"
                          />
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                          <p className="font-serif text-xl text-ink">Residence {u.unit}</p>
                          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                            Floor {u.floor} · {u.totalSqft.toLocaleString()} SF
                            {u.sleeps != null ? ` · Sleeps up to ${u.sleeps}` : ""}
                          </p>
                          <p className="mt-2 font-medium tabular-nums text-ink">{u.priceLabel}</p>
                          <button
                            type="button"
                            onClick={() => setLightboxUnit(u)}
                            className="mt-4 min-h-10 border border-ink/25 px-3 text-[10px] uppercase tracking-[0.14em] hover:bg-ink hover:text-ivory"
                          >
                            See On Building Plan
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-10 text-sm text-ink-soft">
              Choose a tier above to review available Residences.
            </p>
          )}
        </div>
      </section>

      {lightboxUnit ? (
        <BuildingPlanLightbox
          unit={lightboxUnit}
          floorplanSrc={
            roomTypes.find((rt) => rt.id === lightboxUnit.roomTypeId)?.floorplan ?? null
          }
          projectionUrls={projectionUrls}
          onClose={() => setLightboxUnit(null)}
        />
      ) : null}
    </>
  );
}
