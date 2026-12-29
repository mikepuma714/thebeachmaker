"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { InquireButton } from "@/components/InquireButton";
import { Lightbox, type LightboxImage } from "@/components/Lightbox";
import { getRoomTypeSleeps, sleepsBadgeLabel } from "@/data/roomTypes";
import { FLOORS, SUITE_TYPES } from "@/lib/site";

export function ResidencesExplorer({ showFloorPlans = true }: { showFloorPlans?: boolean }) {
  const [floor, setFloor] = useState<(typeof FLOORS)[number]["id"]>("4");
  const [suiteId, setSuiteId] = useState(SUITE_TYPES[0].id);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);

  const suite = useMemo(
    () => SUITE_TYPES.find((item) => item.id === suiteId) ?? SUITE_TYPES[0],
    [suiteId],
  );

  const levelEight = floor === "8";

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Residence floors">
        {FLOORS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={floor === item.id}
            onClick={() => setFloor(item.id)}
            className={`border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
              floor === item.id
                ? "border-ink bg-ink text-ivory"
                : "border-ink/20 text-ink hover:border-bronze"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {levelEight ? (
        <div className="mt-8 border border-bronze/30 bg-linen-deep/50 p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-bronze">Penthouses</p>
          <h3 className="mt-3 font-serif text-3xl text-ink">Private Penthouse Residences, Units 801–810</h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft">
            Ten Private Penthouse Residences with unlimited personal use — 2,180–2,986 SF interiors with balconies up
            to 1,474 SF, Design Poole schemes, and Wolf / Cove / Kohler / Electrolux finishes.
          </p>
          <Link href="/#penthouses" className="mt-5 inline-block text-xs uppercase tracking-[0.18em] text-bronze">
            View Penthouses
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-ink-soft">
            Floors 4 through 7 hold the Residence collection. Residence types are shown for review; availability on a
            given floor is confirmed by inquiry.
          </p>
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Residence types">
            {SUITE_TYPES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={suiteId === item.id}
                onClick={() => setSuiteId(item.id)}
                className={`px-3 py-2 text-sm transition-colors ${
                  suiteId === item.id
                    ? "border-b border-bronze text-ink"
                    : "text-ink-soft/70 hover:text-ink"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <button
                type="button"
                className="relative block aspect-[16/10] w-full overflow-hidden bg-pebble"
                onClick={() => setLightbox({ ...suite.renderings[0], variant: "photo" })}
              >
                <Image
                  src={suite.renderings[0].src}
                  alt={suite.renderings[0].alt}
                  fill
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-cover"
                />
              </button>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {suite.renderings.slice(1).map((image) => (
                  <button
                    key={image.src}
                    type="button"
                    className="relative aspect-[4/3] overflow-hidden bg-pebble"
                    onClick={() => setLightbox({ ...image, variant: "photo" })}
                  >
                    <Image src={image.src} alt={image.alt} fill sizes="20vw" className="object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-bronze">Residence Type</p>
              <h3 className="mt-2 font-serif text-3xl text-ink">{suite.name}</h3>
              {(() => {
                const badge = sleepsBadgeLabel(getRoomTypeSleeps(suite.id));
                return badge ? (
                  <p className="mt-3 inline-block border border-bronze/40 bg-linen-deep/60 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-ink">
                    {badge}
                  </p>
                ) : null;
              })()}
              <p className="mt-3 text-sm leading-7 text-ink-soft">{suite.summary}</p>
              <ul className="mt-5 space-y-2 border-t border-ink/10 pt-5">
                {suite.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm text-ink-soft">
                    <span className="mt-2 h-px w-4 shrink-0 bg-bronze" aria-hidden />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {showFloorPlans ? (
                <div id="floor-plans-panel" className="mt-8 space-y-5">
                  {suite.floorplans.map((plan) => (
                    <article
                      key={plan.src}
                      className="floorplan-surface grid overflow-hidden md:grid-cols-[1.1fr_0.9fr]"
                    >
                      <button
                        type="button"
                        className="floorplan-frame relative block w-full p-4 md:p-5"
                        onClick={() =>
                          setLightbox({
                            ...plan,
                            variant: "floorplan"
                          })
                        }
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={plan.src}
                          alt={plan.alt}
                          width={plan.width}
                          height={plan.height}
                          className="floorplan-blend mx-auto h-auto w-full max-w-md"
                        />
                      </button>
                      <div className="border-t border-bronze/25 p-5 md:border-l md:border-t-0 md:p-6">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-bronze">Blueprint</p>
                        <h4 className="mt-2 font-serif text-2xl text-ink">{plan.label}</h4>
                        <p className="mt-3 text-sm leading-6 text-ink-soft">
                          Review the architectural plan, then request current availability and the complete offering set.
                        </p>
                        <p className="mt-4 text-xs leading-5 text-ink-soft/90">
                          Founders Club turnkey furniture package available with eligible Residences.
                        </p>
                        <div className="mt-6 flex flex-col gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setLightbox({
                                ...plan,
                                variant: "floorplan"
                              })
                            }
                            className="text-left text-xs uppercase tracking-[0.16em] text-bronze underline-offset-4 hover:underline"
                          >
                            Zoom floor plan
                          </button>
                          <InquireButton
                            interest="Resort Residence"
                            className="cta-ink inline-flex px-5 py-3 text-center text-[11px] uppercase tracking-[0.16em]"
                          >
                            Request Floor Plan & Availability
                          </InquireButton>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </>
      )}
      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
