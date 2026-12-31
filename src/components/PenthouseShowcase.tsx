"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { BuildingPlanLightbox } from "@/components/availability/BuildingPlanLightbox";
import { Lightbox, type LightboxImage } from "@/components/Lightbox";
import { penthouseUnitFloorplan } from "@/lib/penthouse-plans";
import { PENTHOUSE_HIGHLIGHTS, PENTHOUSE_UNITS, SCHEMES } from "@/lib/site";
import type { PublicUnit } from "@/lib/availability/types";

type Props = {
  penthouseUnits?: PublicUnit[];
  projectionUrls?: { suites: string; kingQueen: string };
};

export function PenthouseShowcase({ penthouseUnits = [], projectionUrls }: Props) {
  const [schemeId, setSchemeId] = useState<(typeof SCHEMES)[number]["id"]>("A");
  const [roomId, setRoomId] = useState<string>("living-room");
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const [planUnit, setPlanUnit] = useState<PublicUnit | null>(null);
  const scheme = SCHEMES.find((item) => item.id === schemeId) ?? SCHEMES[0];
  const room = scheme.rooms.find((item) => item.id === roomId) ?? scheme.rooms[0];

  const activeByUnit = useMemo(() => {
    const map = new Map<string, PublicUnit>();
    for (const unit of penthouseUnits) map.set(unit.unit, unit);
    return map;
  }, [penthouseUnits]);

  return (
    <div>
      <div className="grid gap-6 border border-bronze/25 bg-linen p-6 md:grid-cols-3 md:gap-0 md:p-0 lg:grid-cols-6">
        {PENTHOUSE_HIGHLIGHTS.map((item, index) => (
          <div
            key={item.title}
            className={`md:px-4 md:py-6 ${index > 0 ? "border-t border-bronze/20 md:border-l md:border-t-0" : ""}`}
          >
            <p className="text-[11px] uppercase tracking-[0.16em] text-bronze">0{index + 1}</p>
            <h3 className="mt-2 font-serif text-lg text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-2" role="tablist" aria-label="Interior schemes">
        {SCHEMES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={schemeId === item.id}
            onClick={() => {
              setSchemeId(item.id);
              setRoomId("living-room");
            }}
            className={`border px-4 py-2 text-[11px] uppercase tracking-[0.16em] ${
              schemeId === item.id ? "border-ink bg-ink text-ivory" : "border-ink/20 text-ink"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <button
          type="button"
          className="relative block aspect-[3/2] w-full overflow-hidden bg-pebble"
          onClick={() => setLightbox({ ...room, variant: "photo" })}
        >
          <Image src={room.src} alt={room.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        </button>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-bronze">Design Poole Interior</p>
          <h3 className="mt-2 font-serif text-3xl italic text-ink">{scheme.name}</h3>
          <p className="mt-3 text-sm leading-7 text-ink-soft">
            Four compositions for each Private Penthouse Residence interior scheme. Renderings are artist&apos;s
            conceptions.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {scheme.rooms.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoomId(item.id)}
                className={`border p-2 text-left ${roomId === item.id ? "border-bronze" : "border-ink/15"}`}
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-pebble">
                  <Image src={item.src} alt={item.alt} fill sizes="20vw" className="object-cover" />
                </span>
                <span className="mt-2 block text-[11px] uppercase tracking-[0.14em] text-ink">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-bronze">Units 801–810</p>
          <h3 className="mt-2 font-serif text-3xl text-ink">Private Penthouse Residences</h3>
          <p className="mt-3 text-sm leading-7 text-ink-soft">
            Square footages below are taken from the penthouse unit diagram and confirmed by PEACE Architecture,
            Architect of Record. Dimensions are approximate. Active Residences open the building-plan lightbox.
          </p>
          <table className="mt-6 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink/20 text-left text-[11px] uppercase tracking-[0.16em] text-ink-soft">
                <th className="py-3 font-medium">Unit</th>
                <th className="py-3 font-medium">Interior SF</th>
                <th className="py-3 font-medium">Plan</th>
              </tr>
            </thead>
            <tbody>
              {PENTHOUSE_UNITS.map((unit) => {
                const active = activeByUnit.get(unit.unit);
                return (
                  <tr key={unit.unit} className="border-b border-ink/10">
                    <td className="py-3 text-ink">
                      {active && projectionUrls ? (
                        <button
                          type="button"
                          onClick={() => setPlanUnit(active)}
                          className="text-left font-medium underline-offset-4 hover:underline"
                          data-penthouse-unit={unit.unit}
                        >
                          Unit {unit.unit}
                        </button>
                      ) : (
                        <>Unit {unit.unit}</>
                      )}
                    </td>
                    <td className="py-3 text-ink-soft">{unit.sf} SF</td>
                    <td className="py-3">
                      {active && projectionUrls ? (
                        <button
                          type="button"
                          onClick={() => setPlanUnit(active)}
                          className="min-h-9 border border-ink/25 px-3 text-[10px] uppercase tracking-[0.14em] hover:bg-ink hover:text-ivory"
                          data-penthouse-plan={unit.unit}
                        >
                          View On Building Plan
                        </button>
                      ) : (
                        <span className="text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="floorplan-surface floorplan-frame p-3"
          onClick={() =>
            setLightbox({
              src: "/images/penthouse-unit-type-diagram.png",
              alt: "Private Penthouse Residence diagram for Units 801 through 810 at The Beachmaker",
              width: 2560,
              height: 1440,
              variant: "floorplan",
            })
          }
        >
          <span className="relative block aspect-[16/10] w-full overflow-hidden">
            <Image
              src="/images/penthouse-unit-type-diagram.png"
              alt="Private Penthouse Residence diagram for Units 801 through 810"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-contain mix-blend-multiply"
            />
          </span>
        </button>
      </div>

      {lightbox ? <Lightbox image={lightbox} onClose={() => setLightbox(null)} /> : null}
      {planUnit && projectionUrls ? (
        <BuildingPlanLightbox
          unit={planUnit}
          floorplanSrc={penthouseUnitFloorplan(planUnit.unit)}
          projectionUrls={projectionUrls}
          onClose={() => setPlanUnit(null)}
        />
      ) : null}
    </div>
  );
}
