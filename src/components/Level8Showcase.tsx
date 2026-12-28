"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox, type LightboxImage } from "@/components/Lightbox";
import { LEVEL8_UNITS, SCHEMES } from "@/lib/site";

export function Level8Showcase() {
  const [schemeId, setSchemeId] = useState<(typeof SCHEMES)[number]["id"]>("A");
  const [roomId, setRoomId] = useState<string>("living-room");
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const scheme = SCHEMES.find((item) => item.id === schemeId) ?? SCHEMES[0];
  const room = scheme.rooms.find((item) => item.id === roomId) ?? scheme.rooms[0];

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Interior schemes">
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
              schemeId === item.id
                ? "border-bathysmal bg-bathysmal text-linen"
                : "border-bathysmal/20 text-bathysmal"
            }`}
          >
            Scheme {item.id}: {item.name}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <button
          type="button"
          className="relative block aspect-[3/2] w-full overflow-hidden bg-pebble"
          onClick={() => setLightbox(room)}
        >
          <Image
            src={room.src}
            alt={room.alt}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
        </button>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-goldsands">
            Scheme {scheme.id}
          </p>
          <h3 className="mt-2 font-serif text-3xl italic">{scheme.name}</h3>
          <p className="mt-3 text-sm leading-7 text-bathysmal/75">
            Four rooms are shown for each Level 8 interior scheme: living room, kitchen and bar, primary bedroom, and primary bath. Renderings are artist&apos;s conceptions.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {scheme.rooms.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoomId(item.id)}
                className={`border p-2 text-left ${roomId === item.id ? "border-goldsands" : "border-bathysmal/15"}`}
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-pebble">
                  <Image src={item.src} alt={item.alt} fill sizes="20vw" className="object-cover" />
                </span>
                <span className="mt-2 block text-[11px] uppercase tracking-[0.14em]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-goldsands">Units 801–810</p>
          <h3 className="mt-2 font-serif text-3xl">Level 8 residences</h3>
          <p className="mt-3 text-sm leading-7 text-bathysmal/75">
            Square footages below are taken from the Level 8 unit diagram and confirmed by PEACE Architecture, Architect of Record. Dimensions are approximate. Bedroom counts, bath counts, balcony areas, and exposures are confirmed in the offering documents.
          </p>
          <table className="mt-6 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-bathysmal/20 text-left text-[11px] uppercase tracking-[0.16em] text-bathysmal/60">
                <th className="py-3 font-medium">Unit</th>
                <th className="py-3 font-medium">Square footage</th>
              </tr>
            </thead>
            <tbody>
              {LEVEL8_UNITS.map((unit) => (
                <tr key={unit.unit} className="border-b border-bathysmal/10">
                  <td className="py-3">Unit {unit.unit}</td>
                  <td className="py-3">{unit.sf} SF</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="border border-bathysmal/15 bg-linen p-3"
          onClick={() =>
            setLightbox({
              src: "/images/level-8-unit-type-diagram.png",
              alt: "Level 8 unit type diagram for The Beachmaker Residences, Units 801 through 810",
              width: 2560,
              height: 1440,
            })
          }
        >
          <Image
            src="/images/level-8-unit-type-diagram.png"
            alt="Level 8 unit type diagram for The Beachmaker Residences, Units 801 through 810"
            width={2560}
            height={1440}
            className="h-auto w-full"
          />
        </button>
      </div>
      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
