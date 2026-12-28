import Link from "next/link";
import { AmenityWipe } from "@/components/AmenityWipe";
import { FaqList } from "@/components/FaqList";
import { InquireButton } from "@/components/InquireButton";
import { InquiryForm } from "@/components/InquiryForm";
import { InteractiveExplorer } from "@/components/InteractiveExplorer";
import { JsonLd } from "@/components/JsonLd";
import { ParallaxFrame } from "@/components/ParallaxFrame";
import { PenthouseShowcase } from "@/components/PenthouseShowcase";
import { RenderingExplorer } from "@/components/RenderingExplorer";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";
import { ScrollIntro } from "@/components/ScrollIntro";
import { SectionHeading } from "@/components/SectionHeading";
import {
  DISCLOSURE,
  ENTITY_DEFINITION,
  FAQS,
  FOUNDERS_PRIVILEGES,
  HERITAGE,
  OCCUPANCY_DRIVERS,
  OWNERSHIP_PILLARS,
  PROCESS_STEPS,
  SITE_NAME,
  STAT_STRIP,
  TIMESHARE_COMPARISON,
  siteUrl,
} from "@/lib/site";

export default function HomePage() {
  const organization = {
    "@context": "https://schema.org",
    "@type": ["Organization", "Resort"],
    name: SITE_NAME,
    description: ENTITY_DEFINITION,
    url: siteUrl(),
    logo: `${siteUrl()}/images/brand/logo-full-dark.png`,
    image: `${siteUrl()}/images/exterior-gulf-side-sunset-hero.webp`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Madeira Beach",
      addressRegion: "FL",
      addressCountry: "US",
    },
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl() },
      { "@type": "ListItem", position: 2, name: "Residences", item: `${siteUrl()}/residences` },
      { "@type": "ListItem", position: 3, name: "Penthouses", item: `${siteUrl()}/penthouses` },
      { "@type": "ListItem", position: 4, name: "Inquire", item: `${siteUrl()}/inquire` },
    ],
  };

  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={organization} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={faq} />
      <ScrollIntro />
      <div id="after-intro" tabIndex={-1} className="scroll-mt-24" />

      <section className="border-b border-ink/10 bg-linen px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-4xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-bronze">The Beachmaker</p>
          <p className="mt-4 text-base leading-7 text-ink-soft md:text-lg">{ENTITY_DEFINITION}</p>
        </div>
      </section>

      <section className="border-b border-ink/10 bg-linen">
        <div className="mx-auto grid max-w-7xl md:grid-cols-4">
          {STAT_STRIP.map((item, index) => (
            <div
              key={item.label}
              className={`px-6 py-10 md:px-8 ${index > 0 ? "border-t border-ink/10 md:border-l md:border-t-0" : ""}`}
            >
              <p className="font-serif text-5xl leading-none text-ink md:text-6xl">{item.value}</p>
              <div className="editorial-rule mt-5 w-10" />
              <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-bronze">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="renderings" className="scroll-mt-24 bg-bathysmal px-5 py-16 text-ivory md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            tone="dark"
            eyebrow="Renderings"
            title="Explore The Beachmaker"
            italic="in full-bleed detail"
            body="A curated gallery of exterior and Residence renderings — navigate with arrows, thumbnails, or click to zoom."
          />
          <div className="mt-10">
            <RenderingExplorer />
          </div>
        </div>
      </section>

      <section id="ownership" className="scroll-mt-24 bg-bathysmal text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            tone="dark"
            eyebrow="Effortless Ownership"
            title="Autograph Collection Managed"
            italic="fee-simple Residences. clear use rights."
            body="The 161 Resort Residences on floors 4–7 are 100% owned fee-simple real estate — legally Residences — with 90 days of personal use per year. Outside those stays, Marriott’s Autograph Collection hotel operates them completely hands-off. The 10 Private Penthouse Residences allow unlimited personal use and full-time living."
          />
          <div className="mt-14 grid gap-px bg-white/10 md:grid-cols-2">
            {OWNERSHIP_PILLARS.map((pillar) => (
              <article key={pillar.title} className="bg-bathysmal-mid px-6 py-8 md:px-8 md:py-10">
                <h3 className="font-serif text-2xl text-ivory md:text-3xl">{pillar.title}</h3>
                <p className="mt-4 text-sm leading-7 text-ivory/78">{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="fee-simple" className="scroll-mt-24 bg-linen px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Fee-Simple vs. Timeshare"
            title="Deed it. Own it."
            italic="This is not a timeshare."
            body="The Beachmaker is recorded fee-simple condominium real estate with Autograph Collection hotel management for Resort Residences outside personal stays — not a fractional right-to-use timeshare."
          />
          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/20 text-left text-[11px] uppercase tracking-[0.16em] text-ink-soft">
                  <th className="py-4 pr-4 font-medium">Topic</th>
                  <th className="py-4 pr-4 font-medium text-ink">The Beachmaker</th>
                  <th className="py-4 font-medium">Typical timeshare</th>
                </tr>
              </thead>
              <tbody>
                {TIMESHARE_COMPARISON.map((row) => (
                  <tr key={row.topic} className="border-b border-ink/10 align-top">
                    <td className="py-5 pr-4 font-medium text-ink">{row.topic}</td>
                    <td className="py-5 pr-4 text-ink-soft">{row.beachmaker}</td>
                    <td className="py-5 text-ink-soft/80">{row.timeshare}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="occupancy" className="scroll-mt-24 bg-linen-deep/55 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Occupancy Drivers"
            title="Resort scarcity,"
            italic="engineered for demand"
            body="Boutique inventory, Autograph Collection distribution, destination amenities, and John's Pass location demand support year-round resort energy for owners."
          />
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {OCCUPANCY_DRIVERS.map((item, index) => (
              <article key={item.title} className="border-t border-ink/15 pt-6">
                <p className="text-[11px] uppercase tracking-[0.18em] text-bronze">0{index + 1}</p>
                <h3 className="mt-2 font-serif text-2xl text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-ink-soft">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-linen-deep/60 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Path to Ownership"
              title="A Seamless Path"
              italic="to fee-simple ownership"
              body="Five clear milestones — from Residence selection to turnkey coastal living."
            />
            <InquireButton className="cta-gold mt-8 inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
              Begin the conversation
            </InquireButton>
          </div>
          <ol>
            {PROCESS_STEPS.map((item) => (
              <li key={item.step} className="grid gap-4 border-t border-ink/10 py-8 md:grid-cols-[5.5rem_1fr] md:gap-8">
                <p className="font-serif text-4xl text-bronze md:text-5xl">{item.step}</p>
                <div>
                  <h3 className="font-serif text-2xl text-ink md:text-3xl">{item.title}</h3>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft md:text-base">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ParallaxFrame
        src="/images/exterior-gulf-side-pool-deck.webp"
        alt="Gulf-side pool deck and Residences at The Beachmaker"
        className="h-[62vh] min-h-[420px] w-full"
        sizes="100vw"
      >
        <div className="scrim-editorial-center absolute inset-0" />
        <div className="relative z-10 flex h-full items-end px-5 pb-14 md:px-12">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.24em] text-champagne">Madeira Beach</p>
            <p className="mt-4 font-serif text-4xl leading-tight text-ivory md:text-6xl">
              Laid-back luxury,
              <span className="mt-2 block italic text-goldsands">professionally kept</span>
            </p>
          </div>
        </div>
      </ParallaxFrame>

      <section className="bg-bathysmal text-ivory">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-[0.95fr_1.05fr] md:px-8 md:py-28">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-champagne">Founders Club</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
              Be one of the few.
              <span className="mt-2 block italic text-goldsands">Own first.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-ivory/80 md:text-base">
              The earliest owners are welcomed into the Founders Club — premier Residence selection, a luxury furniture
              package included, and full amenity access.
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
              <div key={item.title} className="border-t border-white/15 pt-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-champagne">0{index + 1}</p>
                <h3 className="mt-2 font-serif text-2xl md:text-3xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-ivory/78">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="interactive" className="scroll-mt-24 bg-linen px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Interactive Building Explorer"
            title="Walk the elevations"
            italic="Gulf-side and street-front"
            body="Explore interactive hotspots on both building elevations, with a crawlable Residence and amenity summary for search and AI systems."
          />
          <div className="mt-12">
            <InteractiveExplorer />
          </div>
        </div>
      </section>

      <section id="residences" className="scroll-mt-24 bg-linen px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Residences"
            title="161 fee-simple Resort Residences"
            italic="floors 4 through 7"
            body="King, Double Queen, Cabana, One-Bedroom Villa, and Hospitality Residences — 90 personal-use days per year, Autograph Collection hotel-managed outside those stays."
          />
          <div id="floor-plans" className="mt-12 scroll-mt-28">
            <ResidencesExplorer />
          </div>
        </div>
      </section>

      <section id="penthouses" className="scroll-mt-24 bg-linen-deep/55 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Penthouses"
            title="Private Penthouse Residences"
            italic="Units 801–810"
            body="Ten Private Penthouse Residences with unlimited personal use and full-time living allowed — 2,180–2,986 SF interiors, balconies up to 1,474 SF, and Design Poole schemes."
          />
          <div className="mt-12">
            <PenthouseShowcase />
          </div>
        </div>
      </section>

      <section id="amenities" className="scroll-mt-24 bg-bathysmal text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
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
            className="mt-10 inline-block text-xs uppercase tracking-[0.18em] text-champagne hover:text-goldsands"
          >
            View all amenities
          </Link>
        </div>
      </section>

      <section id="area" className="scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Madeira Beach & John's Pass"
            title="Heritage on the Gulf"
            italic="Stay. Play. Relax away."
            body="A coastal community shaped by an 1848 hurricane pass, 1920s pioneers, and a new Town Center with park and beach bridge — one mile from John's Pass Village & Boardwalk."
          />
          <div className="mt-14 grid gap-10 lg:grid-cols-3">
            {[HERITAGE.johnsPass, HERITAGE.madeiraFounding, HERITAGE.townCenter].map((item) => (
              <article key={item.title} className="border-t-2 border-redington/80 pt-6">
                <h3 className="font-serif text-2xl text-ink">{item.title}</h3>
                <p className="mt-4 text-sm leading-7 text-ink-soft">{item.body}</p>
              </article>
            ))}
          </div>
          <Link href="/area" className="mt-10 inline-block text-xs uppercase tracking-[0.18em] text-bronze">
            Explore the area
          </Link>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 bg-linen-deep/40 px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Direct answers" italic="buyers ask first" />
          <div className="mt-10">
            <FaqList items={FAQS} />
          </div>
        </div>
      </section>

      <section id="inquire" className="scroll-mt-24 border-t border-ink/10 bg-linen px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Inquire"
              title="Begin with a"
              italic="private conversation"
              body="Tell us whether you are considering a Resort Residence, a Private Penthouse Residence, or Founders Club. Pricing and availability are confirmed directly."
            />
            <div className="mt-8 space-y-3 text-[11px] leading-5 text-ink-soft/80">
              {DISCLOSURE.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="border border-ink/15 bg-ivory/40 p-6 md:p-8">
            <InquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
