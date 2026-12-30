"use client";

import { useMemo, useState } from "react";
import { computeDepositClient, formatUsdClient } from "@/components/availability/formatUsd";
import type { PublicUnit, RoomTypeId } from "@/lib/availability/types";
import {
  PROJECTION_DISCLOSURE,
  PROJECTION_UNIT_SPECIFIC_NOTE,
} from "@/lib/projections";

const DEFAULT_UNIT = "409";

const ROOM_TYPE_OPTIONS: { id: RoomTypeId; label: string; listPrice: number }[] = [
  { id: "king", label: "King", listPrice: 837_583 },
  { id: "double-queen", label: "Double Queen", listPrice: 837_583 },
  { id: "cabana", label: "Cabana", listPrice: 837_583 },
  { id: "villa", label: "One Bedroom Villa", listPrice: 1_898_593 },
  { id: "family", label: "Family Suite", listPrice: 1_898_593 },
  { id: "hospitality", label: "Hospitality / Executive", listPrice: 1_898_593 },
  { id: "penthouse", label: "Private Penthouse Residences", listPrice: 3_270_000 },
];

type Props = {
  units: PublicUnit[];
  projectionUrls: { suites: string; kingQueen: string };
};

export function HowBuyingWorks({ units, projectionUrls }: Props) {
  const sorted = useMemo(
    () =>
      [...units].sort((a, b) =>
        a.unit.localeCompare(b.unit, undefined, { numeric: true }),
      ),
    [units],
  );

  const defaultUnit = sorted.find((u) => u.unit === DEFAULT_UNIT) ?? sorted[0] ?? null;
  const [selectedUnitId, setSelectedUnitId] = useState(defaultUnit?.unit ?? "");
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<RoomTypeId>(
    defaultUnit?.roomTypeId ?? "king",
  );
  /** When true, deposit math follows the specific Residence; otherwise room-type list price. */
  const [useSpecificUnit, setUseSpecificUnit] = useState(true);

  const selectedUnit = sorted.find((u) => u.unit === selectedUnitId) ?? null;

  const roomOption =
    ROOM_TYPE_OPTIONS.find((r) => r.id === selectedRoomTypeId) ?? ROOM_TYPE_OPTIONS[0];

  const penthouseMin = useMemo(() => {
    const prices = sorted.filter((u) => u.tierId === "penthouse").map((u) => u.price);
    return prices.length ? Math.min(...prices) : 3_270_000;
  }, [sorted]);

  const roomTypePrice =
    selectedRoomTypeId === "penthouse" ? penthouseMin : roomOption.listPrice;

  const price = useSpecificUnit && selectedUnit ? selectedUnit.price : roomTypePrice;
  const deposit = computeDepositClient(price);
  const priceLabel = formatUsdClient(price);

  const summary =
    useSpecificUnit && selectedUnit
      ? `Deposit schedule for Residence ${selectedUnit.unit} — ${roomOption.label} — ${selectedUnit.priceLabel}.${
          selectedUnit.sleeps != null
            ? ` Floor ${selectedUnit.floor} · ${selectedUnit.totalSqft.toLocaleString()} SF · Sleeps up to ${selectedUnit.sleeps}.`
            : ` Floor ${selectedUnit.floor} · ${selectedUnit.totalSqft.toLocaleString()} SF.`
        }`
      : `Deposit schedule by room type — ${roomOption.label} at ${priceLabel}.`;

  const roomLabelForUnit = (id: RoomTypeId) =>
    ROOM_TYPE_OPTIONS.find((r) => r.id === id)?.label ?? id;

  return (
    <section
      id="how-to-buy"
      className="scroll-mt-28 border-t border-ink/10 bg-linen-deep/40 px-5 py-16 pb-28 sm:scroll-mt-24 md:px-8 md:py-20 md:pb-20"
      data-how-buying-works
    >
      <div className="mx-auto max-w-3xl lg:pr-0">
        <h2 className="font-serif text-3xl text-ink md:text-4xl">How buying works</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft md:text-base">
          $5,000 at signing starts a 15-day Florida condominium document review. After that review,
          bring total deposits to 20% of the purchase price. The remaining 80% is due at closing.
        </p>

        <div className="mt-10" data-unit-picker>
          <p className="text-sm text-ink-soft">
            View the deposit schedule by room type or select a specific Residence.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="buying-room-type"
                className="text-[11px] uppercase tracking-[0.16em] text-bronze"
              >
                By Room Type
              </label>
              <select
                id="buying-room-type"
                value={selectedRoomTypeId}
                onChange={(e) => {
                  const id = e.target.value as RoomTypeId;
                  setSelectedRoomTypeId(id);
                  setUseSpecificUnit(false);
                  const first = sorted.find((u) => u.roomTypeId === id);
                  if (first) setSelectedUnitId(first.unit);
                }}
                className="mt-2 min-h-12 w-full border border-ink/20 bg-linen px-4 text-sm text-ink outline-none focus:border-bronze"
              >
                {ROOM_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="buying-residence"
                className="text-[11px] uppercase tracking-[0.16em] text-bronze"
              >
                By Specific Residence
              </label>
              <select
                id="buying-residence"
                value={selectedUnitId}
                onChange={(e) => {
                  const unit = sorted.find((u) => u.unit === e.target.value);
                  if (!unit) return;
                  setSelectedUnitId(unit.unit);
                  setSelectedRoomTypeId(unit.roomTypeId);
                  setUseSpecificUnit(true);
                }}
                className="mt-2 min-h-12 w-full border border-ink/20 bg-linen px-4 text-sm text-ink outline-none focus:border-bronze"
              >
                {sorted.map((u) => (
                  <option key={u.unit} value={u.unit}>
                    Residence {u.unit} · {roomLabelForUnit(u.roomTypeId)} · {u.priceLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <p className="mt-8 text-sm text-ink-soft" data-buying-unit-summary>
          {summary}
        </p>
        <dl
          className="mt-6 space-y-6 border border-ink/15 bg-linen p-6 pr-14 md:p-8 md:pr-8"
          data-buying-math
        >
          <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
            <dt className="text-sm text-ink-soft">Purchase price</dt>
            <dd className="font-medium tabular-nums text-ink">{priceLabel}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
            <dt className="text-sm text-ink-soft">$5,000 at signing</dt>
            <dd className="font-medium tabular-nums text-ink">
              {formatUsdClient(deposit.dueAtSigning)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
            <dt className="text-sm text-ink-soft">Top-up after 15-day review</dt>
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
            <dt className="text-sm text-ink-soft">80% balance at closing</dt>
            <dd className="font-medium tabular-nums text-ink">
              {formatUsdClient(deposit.dueAtClosing80Pct)}
            </dd>
          </div>
        </dl>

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
              Show me the 3rd party projections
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
          <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
            {PROJECTION_UNIT_SPECIFIC_NOTE}
          </p>
        </div>
      </div>
    </section>
  );
}
