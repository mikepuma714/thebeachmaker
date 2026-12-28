"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox, type LightboxImage } from "@/components/Lightbox";
import { LEVEL8_HIGHLIGHTS, LEVEL8_UNITS, SCHEMES } from "@/lib/site";

export function Level8Showcase() {
  const [schemeId, setSchemeId] = useState<(typeof SCHEMES)[number]["id"]>("A");
  const [roomId, setRoomId] = useState<string>("living-room");
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const scheme = SCHEMES.find((item) => item.id === schemeId) ?? SCHEMES[0];
  const room = scheme.rooms.find((item) => item.id === roomId) ?? scheme.rooms[0];

  return (
    <div>
      <div className="grid gap-6 border border-bronze/25 bg-linen p-6 md:grid-cols-5 md:gap-0 md:p-0">
        {LEVEL8_HIGHLIGHTS.map((item, index) => (
          <div
            key={item.title}
            className={`md:px-5 md:py-6 ${index > 0 ? "border-t border-bronze/20 md:border-l md:border-t-0" : ""}`}
          >
            <p className="text-[11px] uppercase tracking-[0.16em] text-bronze">0{index + 1}</p>
            <h3 className="mt-2 font-serif text-lg text-ink md:text-xl">{item.title}</h3>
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
            className={`border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
              schemeId === item.id
                ? "border-ink bg-ink text-ivory"
                : "border-ink/20 text-ink hover:border-bronze"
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
          onClick={() => setLightbox({ ...room, variant: "photo", caption: `${scheme.name} · ${room.label}` })}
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
          <p className="text-xs uppercase tracking-[0.18em] text-bronze">Design Poole Interior</p>
          <h3 className="mt-2 font-serif text-3xl italic text-ink">{scheme.name}</h3>
          <p className="mt-3 text-sm leading-7 text-ink-soft">
            Four compositions for each Level 8 interior scheme: living room, kitchen and bar, primary bedroom, and
            primary bath. Renderings are artist&apos;s conceptions.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {scheme.rooms.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoomId(item.id)}
                className={`border p-2 text-left transition-colors ${
                  roomId === item.id ? "border-bronze" : "border-ink/15 hover:border-bronze/50"
                }`}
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
          <h3 className="mt-2 font-serif text-3xl text-ink">Level 8 Residences</h3>
          <p className="mt-3 text-sm leading-7 text-ink-soft">
            Square footages below are taken from the Level 8 unit diagram and confirmed by PEACE Architecture,
            Architect of Record. Dimensions are approximate. Bedroom counts, bath counts, balcony areas, and exposures
            are confirmed in the offering documents.
          </p>
          <table className="mt-6 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink/20 text-left text-[11px] uppercase tracking-[0.16em] text-ink-soft">
                <th className="py-3 font-medium">Unit</th>
                <th className="py-3 font-medium">Interior SF</th>
              </tr>
            </thead>
            <tbody>
              {LEVEL8_UNITS.map((unit) => (
                <tr key={unit.unit} className="border-b border-ink/10">
                  <td className="py-3 text-ink">Unit {unit.unit}</td>
                  <td className="py-3 text-ink-soft">{unit.sf} SF</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="floorplan-surface floorplan-frame p-3"
          onClick={() =>
            setLightbox({
              src: "/images/level-8-unit-type-diagram.png",
              alt: "Level 8 Residence diagram for Units 801 through 810 at The Beachmaker",
              width: 2560,
              height: 1440,
              variant: "floorplan",
              caption: "Level 8 · Units 801–810",
            })
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/level-8-unit-type-diagram.png"
            alt="Level 8 Residence diagram for Units 801 through 810 at The Beachmaker"
            width={2560}
            height={1440}
            className="floorplan-blend h-auto w-full"
          />
        </button>
      </div>
      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
