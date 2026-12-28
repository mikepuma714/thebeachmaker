import type { Metadata } from "next";
import Image from "next/image";
import { InnerPage } from "@/components/InnerPage";
import { AMENITIES } from "@/lib/site";

export const metadata: Metadata = {
  title: "Amenities",
  description:
    "Resort amenities at The Beachmaker: event venues, Bom Bom Pool Bar, Cozina, lobby bar, Archies Bodega, and two pools.",
  alternates: { canonical: "/amenities" },
};

export default function AmenitiesPage() {
  return (
    <InnerPage eyebrow="Amenities" title="A resort day," italic="close at hand">
      <div className="grid gap-12">
        {AMENITIES.map((amenity) => (
          <article key={amenity.title} className="grid gap-6 border-t border-ink/15 pt-8 md:grid-cols-2">
            <div>
              <h2 className="font-serif text-3xl text-ink">{amenity.title}</h2>
              <p className="mt-3 text-sm leading-7 text-ink-soft">{amenity.body}</p>
            </div>
            <div className="grid gap-3">
              {amenity.images.map((image) => (
                <div key={image.src} className="relative aspect-[16/10] overflow-hidden bg-bathysmal-mid">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </InnerPage>
  );
}
