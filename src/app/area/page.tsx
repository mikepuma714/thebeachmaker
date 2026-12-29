import type { Metadata } from "next";
import Image from "next/image";
import { InnerPage } from "@/components/InnerPage";
import { HERITAGE, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Madeira Beach & John's Pass",
  description:
    "The Beachmaker sits in Madeira Beach, Florida — one mile from John's Pass Village & Boardwalk (millions of annual area visitors), with Town Center park and a 3rd-floor pedestrian bridge to the Gulf.",
  alternates: { canonical: "/area" },
  openGraph: {
    url: `${siteUrl()}/area`,
    images: [{ url: "/images/exterior-gulf-side-sunset-hero.webp", width: 1600, height: 900 }],
  },
};

export default function AreaPage() {
  return (
    <InnerPage eyebrow="The area" title="Madeira Beach" italic="and John's Pass heritage">
      <p className="max-w-2xl text-base leading-7 text-ink-soft">
        The Beachmaker is located in Madeira Beach, Florida — approximately one mile from John&apos;s Pass Village &amp;
        Boardwalk. A coastal community shaped by an 1848 hurricane pass, 1920s pioneers, and a new Town Center with park
        and beach bridge.
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        {[HERITAGE.johnsPass, HERITAGE.madeiraFounding, HERITAGE.townCenter].map((item) => (
          <article key={item.title} className="border-t-2 border-redington/80 pt-6">
            <h2 className="font-serif text-2xl text-ink">{item.title}</h2>
            <p className="mt-4 text-sm leading-7 text-ink-soft">{item.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          {
            src: "/images/beach-sunset.webp",
            alt: "Sunset over the Gulf of Mexico from a white-sand Madeira Beach shoreline",
          },
          {
            src: "/images/beach-day.webp",
            alt: "Bright daytime white-sand beach and turquoise Gulf water",
          },
          {
            src: "/images/beach-dune-path.webp",
            alt: "Sandy path through sea oats and dunes leading to the Gulf beach",
          },
        ].map((image) => (
          <div key={image.src} className="relative aspect-[4/3] overflow-hidden">
            <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover" />
          </div>
        ))}
      </div>
    </InnerPage>
  );
}
