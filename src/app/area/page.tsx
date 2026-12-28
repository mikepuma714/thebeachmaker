import type { Metadata } from "next";
import Image from "next/image";
import { InnerPage } from "@/components/InnerPage";

export const metadata: Metadata = {
  title: "Madeira Beach & John's Pass",
  description:
    "The Beachmaker is in Madeira Beach, Florida, just a mile from John's Pass, with nearly four million visitors each year.",
  alternates: { canonical: "/area" },
};

export default function AreaPage() {
  return (
    <InnerPage eyebrow="The area" title="Madeira Beach" italic="and John's Pass">
      <p className="max-w-2xl text-base leading-7 text-ink-soft">
        The Beachmaker is located just a mile from John&apos;s Pass, a Gulf Coast destination with shops, restaurants,
        bars, family adventures, watersports, and fishing. With nearly four million visitors each year, Madeira Beach
        offers a relaxed local character and a lively shore.
      </p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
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
