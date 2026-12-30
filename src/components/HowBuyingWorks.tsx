"use client";

import { useMemo, useState } from "react";
import { computeDepositClient, formatUsdClient } from "@/components/availability/formatUsd";
import type { PublicUnit } from "@/lib/availability/types";

const PROJECTION_DISCLOSURE =
  "These are third-party projections prepared by Davidson Hospitality Group, the management company. They are not a guarantee of future results and are not representations of the developer.";

const DEFAULT_UNIT = "409";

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
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const selected =
    sorted.find((u) => u.unit === selectedUnitId) ?? defaultUnit;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((u) => {
      const hay = `${u.unit} ${u.type} ${u.category} ${u.roomTypeId}`.toLowerCase();
      return hay.includes(q) || u.unit.includes(q);
    });
  }, [sorted, query]);

  const deposit = selected
    ? selected.deposit ?? computeDepositClient(selected.price)
    : null;

  const roomLabel = selected
    ? selected.roomTypeId === "penthouse"
      ? "Private Penthouse"
      : selected.roomTypeId === "double-queen"
        ? "Double Queen"
        : selected.roomTypeId === "cabana"
          ? "Cabana"
          : selected.roomTypeId === "villa"
            ? "One Bedroom Villa"
            : selected.roomTypeId === "family"
              ? "Family Suite"
              : selected.roomTypeId === "hospitality"
                ? "Hospitality / Executive"
                : "King"
    : "";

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

        <div className="relative mt-10" data-unit-picker>
          <label htmlFor="unit-search" className="text-[11px] uppercase tracking-[0.16em] text-bronze">
            Choose a Residence
          </label>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              id="unit-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setMenuOpen(true);
              }}
              onFocus={() => setMenuOpen(true)}
              placeholder='Type a unit — e.g. "509" or "802"'
              className="min-h-12 flex-1 border border-ink/20 bg-linen px-4 text-sm text-ink outline-none focus:border-bronze"
              autoComplete="off"
            />
            <select
              aria-label="Select residence"
              value={selected?.unit ?? ""}
              onChange={(e) => {
                setSelectedUnitId(e.target.value);
                setQuery("");
                setMenuOpen(false);
              }}
              className="min-h-12 border border-ink/20 bg-linen px-4 text-sm text-ink outline-none focus:border-bronze sm:min-w-[14rem]"
            >
              {sorted.map((u) => (
                <option key={u.unit} value={u.unit}>
                  {u.unit} · {formatUsdClient(u.price)}
                </option>
              ))}
            </select>
          </div>

          {menuOpen && query.trim() ? (
            <ul
              className="absolute z-20 mt-1 max-h-64 w-full overflow-auto border border-ink/15 bg-linen shadow-lg"
              role="listbox"
            >
              {filtered.length === 0 ? (
                <li className="px-4 py-3 text-sm text-ink-soft">No matching Residences.</li>
              ) : (
                filtered.slice(0, 12).map((u) => (
                  <li key={u.unit}>
                    <button
                      type="button"
                      role="option"
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-linen-deep/60"
                      onClick={() => {
                        setSelectedUnitId(u.unit);
                        setQuery("");
                        setMenuOpen(false);
                      }}
                    >
                      <span className="font-medium text-ink">Residence {u.unit}</span>
                      <span className="tabular-nums text-ink-soft">{u.priceLabel}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </div>

        {selected && deposit ? (
          <>
            <p className="mt-8 text-sm text-ink-soft" data-buying-unit-summary>
              Deposit schedule for Residence {selected.unit} — {roomLabel} — {selected.priceLabel}.
              {selected.sleeps != null
                ? ` Floor ${selected.floor} · ${selected.totalSqft.toLocaleString()} SF · Sleeps up to ${selected.sleeps}.`
                : ` Floor ${selected.floor} · ${selected.totalSqft.toLocaleString()} SF.`}
            </p>
            <dl
              className="mt-6 space-y-6 border border-ink/15 bg-linen p-6 pr-14 md:p-8 md:pr-8"
              data-buying-math
            >
              <div className="flex justify-between gap-4 border-b border-ink/10 pb-4">
                <dt className="text-sm text-ink-soft">Purchase price</dt>
                <dd className="font-medium tabular-nums text-ink">{selected.priceLabel}</dd>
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
          </>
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
        </div>
      </div>
    </section>
  );
}
