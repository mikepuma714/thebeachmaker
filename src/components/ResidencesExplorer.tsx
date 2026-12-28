"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Lightbox, type LightboxImage } from "@/components/Lightbox";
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
            className={`border px-4 py-2 text-[11px] uppercase tracking-[0.16em] ${
              floor === item.id
                ? "border-bathysmal bg-bathysmal text-linen"
                : "border-bathysmal/20 text-bathysmal hover:border-goldsands"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {levelEight ? (
        <div className="mt-8 border border-bathysmal/15 p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-goldsands">Level 8</p>
          <h3 className="mt-3 font-serif text-3xl">Private homes, Units 801–810</h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-bathysmal/75">
            Level 8 is reserved for the ten private homes. Review the residence diagram, interior schemes, and confirmed square footages in the Level 8 showcase.
          </p>
          <Link href="/#level-8" className="mt-5 inline-block text-xs uppercase tracking-[0.18em] text-derecho">
            View Level 8
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-bathysmal/70">
            Floors 4 through 7 hold the residence collection. Suite types are shown here for review; availability on a given floor is confirmed by inquiry.
          </p>
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Suite types">
            {SUITE_TYPES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={suiteId === item.id}
                onClick={() => setSuiteId(item.id)}
                className={`px-3 py-2 text-sm ${
                  suiteId === item.id ? "border-b border-goldsands text-bathysmal" : "text-bathysmal/60 hover:text-bathysmal"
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
                onClick={() => setLightbox(suite.renderings[0])}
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
                    onClick={() => setLightbox(image)}
                  >
                    <Image src={image.src} alt={image.alt} fill sizes="20vw" className="object-cover" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-goldsands">{suite.name}</p>
              <h3 className="mt-2 font-serif text-3xl">{suite.name}</h3>
              <p className="mt-3 text-sm leading-7 text-bathysmal/75">{suite.summary}</p>
              {showFloorPlans ? (
                <div className="mt-6 space-y-4">
                  {suite.floorplans.map((plan) => (
                    <button
                      key={plan.src}
                      type="button"
                      className="block w-full border border-bathysmal/15 bg-white/40 p-3"
                      onClick={() => setLightbox(plan)}
                    >
                      <Image
                        src={plan.src}
                        alt={plan.alt}
                        width={plan.width}
                        height={plan.height}
                        className="mx-auto h-auto w-full max-w-md"
                      />
                      <span className="mt-2 block text-left text-xs uppercase tracking-[0.14em] text-bathysmal/60">
                        View floor plan
                      </span>
                    </button>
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
