import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AmenityWipe } from "@/components/AmenityWipe";
import { AvailabilityExplorer } from "@/components/availability/AvailabilityExplorer";
import { HomeFaq } from "@/components/HomeFaq";
import { HomeGuides } from "@/components/HomeGuides";
import { HowBuyingWorks } from "@/components/HowBuyingWorks";
import { InquireButton } from "@/components/InquireButton";
import { JsonLd } from "@/components/JsonLd";
import { PenthouseShowcase } from "@/components/PenthouseShowcase";
import { SectionHeading } from "@/components/SectionHeading";
import { DetailGallery } from "@/components/v2/DetailGallery";
import { FeaturedExpand } from "@/components/v2/FeaturedExpand";
import { HeroCanvas } from "@/components/v2/HeroCanvas";
import { HOME_FAQS } from "@/data/homeFaq";
import { getArticles } from "@/lib/articles";
import {
  getProjectionDownloadUrls,
  getPublicUnits,
  getRoomTypeSummaries,
  getTierSummaries,
} from "@/lib/availability/inventory";
import { homepageGraphJsonLd } from "@/lib/seo";
import { FOUNDERS_PRIVILEGES, OWNERSHIP_PILLARS, TIMESHARE_COMPARISON } from "@/lib/site";

export default async function HomePage() {
  const articles = await getArticles();

  return (
    <>
      <JsonLd data={homepageGraphJsonLd(HOME_FAQS)} />
      <HeroCanvas />
      <div id="after-intro" tabIndex={-1} className="scroll-mt-24" />

      <Suspense
        fallback={
          <section className="bg-linen px-5 py-24 md:px-8">
            <div className="mx-auto max-w-7xl">
              <p className="text-[11px] uppercase tracking-[0.24em] text-ink-soft">Availability</p>
              <p className="mt-4 font-serif text-3xl text-ink">Loading availability…</p>
            </div>
          </section>
        }
      >
        <HomeAvailability />
      </Suspense>

      <Suspense fallback={null}>
        <HomeBuying />
      </Suspense>

      <FeaturedExpand />

      <DetailGallery />

      <section id="ownership" className="scroll-mt-24 bg-bathysmal text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <SectionHeading
            tone="dark"
            eyebrow="Effortless Ownership"
            title="Deed it. Own it."
            italic="Expertly managed, effortless ownership."
            body="Fee simple means you own your specific Residence outright with your own recorded deed — unlike a timeshare, which only gives you the right to use time. The 161 Resort Residences on floors 4–7 include 90 days of personal use per year; outside those stays — expertly managed, effortless ownership. The 10 Private Penthouse Residences allow unlimited personal use, full-time living, and 30-day rentals where permitted."
          />
          <div className="mt-14 grid gap-px bg-white/10 md:grid-cols-2">
            {OWNERSHIP_PILLARS.map((pillar) => (
              <article key={pillar.title} className="bg-bathysmal-mid px-6 py-8 md:px-8 md:py-10">
                <h3 className="font-serif text-2xl text-ivory md:text-3xl">{pillar.title}</h3>
                <p className="mt-4 text-sm leading-7 text-ivory/85">{pillar.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-16 overflow-x-auto">
            <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/65">
              Condo-hotel vs. timeshare
            </p>
            <table className="mt-6 w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/20 text-left text-[11px] uppercase tracking-[0.16em] text-ivory/65">
                  <th className="py-4 pr-4 font-medium">Topic</th>
                  <th className="py-4 pr-4 font-medium text-ivory">The Beachmaker</th>
                  <th className="py-4 font-medium">Typical timeshare</th>
                </tr>
              </thead>
              <tbody>
                {TIMESHARE_COMPARISON.map((row) => (
                  <tr key={row.topic} className="border-b border-white/10 align-top">
                    <td className="py-5 pr-4 font-medium text-ivory">{row.topic}</td>
                    <td className="py-5 pr-4 text-ivory/85">{row.beachmaker}</td>
                    <td className="py-5 text-ivory/60">{row.timeshare}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="founders" className="scroll-mt-24 bg-linen px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-bronze">Founders Club</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-ink md:text-5xl">
              Be one of the few.
              <span className="mt-2 block italic text-ink/85">Own first.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-ink-soft md:text-base">
              The earliest owners are welcomed into the Founders Club — premier Residence selection, a luxury
              furniture package included, and full amenity access around the park and resort.
            </p>
            <InquireButton
              interest="Founders Club"
              className="cta-gold mt-8 inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]"
            >
              Register Founders interest
            </InquireButton>
          </div>
          <div className="grid gap-6">
            {FOUNDERS_PRIVILEGES.map((item, index) => (
              <div key={item.title} className="border-t border-ink/15 pt-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">0{index + 1}</p>
                <h3 className="mt-2 font-serif text-2xl text-ink md:text-3xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-ink-soft">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <section id="penthouses" className="scroll-mt-24 bg-linen-deep/55 px-5 py-16 md:px-8 md:py-20">
            <div className="mx-auto max-w-7xl">
              <p className="font-serif text-3xl text-ink">Loading penthouses…</p>
            </div>
          </section>
        }
      >
        <HomePenthouses />
      </Suspense>

      <section id="amenities" className="scroll-mt-24 bg-bathysmal text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <SectionHeading
            tone="dark"
            eyebrow="Amenities"
            title="Resort life,"
            italic="everyday"
            body="Dining, dual pools, lounges, coffeehouse, and event venues — destination amenities that support occupancy and owner lifestyle."
          />
          <div className="mt-12">
            <AmenityWipe />
          </div>
          <Link
            href="/amenities"
            className="mt-10 inline-block text-xs uppercase tracking-[0.18em] text-ivory/85 hover:text-ivory"
          >
            View all amenities
          </Link>
        </div>
      </section>

      <Suspense fallback={null}>
        <HomeFaqBlock />
      </Suspense>

      <HomeGuides articles={articles} />
    </>
  );
}

async function HomeAvailability() {
  await connection();
  const units = getPublicUnits();
  const roomTypes = getRoomTypeSummaries(units);
  const tiers = getTierSummaries(units);
  const projectionUrls = getProjectionDownloadUrls();

  return (
    <AvailabilityExplorer
      units={units}
      roomTypes={roomTypes}
      tiers={tiers}
      projectionUrls={projectionUrls}
    />
  );
}

async function HomeBuying() {
  await connection();
  const units = getPublicUnits();
  const projectionUrls = getProjectionDownloadUrls();
  return <HowBuyingWorks units={units} projectionUrls={projectionUrls} />;
}

async function HomePenthouses() {
  await connection();
  const units = getPublicUnits().filter((u) => u.tierId === "penthouse");
  const projectionUrls = getProjectionDownloadUrls();

  return (
    <section id="penthouses" className="scroll-mt-24 bg-linen-deep/55 px-5 py-16 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Penthouses"
          title="Private Penthouse Residences"
          italic="Units 801–810"
          body="Ten Private Penthouse Residences with unlimited personal use, full-time living, and 30-day rental eligibility — 2,180–2,986 SF interiors, balconies up to 1,474 SF, and Design Poole schemes."
        />
        <div className="mt-12">
          <PenthouseShowcase penthouseUnits={units} projectionUrls={projectionUrls} />
        </div>
      </div>
    </section>
  );
}

async function HomeFaqBlock() {
  await connection();
  const projectionUrls = getProjectionDownloadUrls();
  return <HomeFaq projectionUrls={projectionUrls} />;
}
