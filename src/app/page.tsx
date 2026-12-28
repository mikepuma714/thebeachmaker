import Image from "next/image";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { InquireButton } from "@/components/InquireButton";
import { InquiryForm } from "@/components/InquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { Level8Showcase } from "@/components/Level8Showcase";
import { ParallaxFrame } from "@/components/ParallaxFrame";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";
import { ScrollIntro } from "@/components/ScrollIntro";
import { SectionHeading } from "@/components/SectionHeading";
import {
  AMENITIES,
  FAQS,
  FOUNDERS_PRIVILEGES,
  OWNERSHIP_PILLARS,
  PROCESS_STEPS,
  SITE_NAME,
  STAT_STRIP,
  siteUrl,
} from "@/lib/site";

export default function HomePage() {
  const residence = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: SITE_NAME,
    description:
      "Preconstruction Autograph Collection Residences in Madeira Beach, Florida, with 161 exclusive Residences and 10 Level 8 private homes — deeded ownership with Marriott Autograph Collection hotel management outside personal stays.",
    url: siteUrl(),
    image: `${siteUrl()}/images/hero-poster.webp`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Madeira Beach",
      addressRegion: "FL",
      addressCountry: "US",
    },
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
      <JsonLd data={residence} />
      <JsonLd data={faq} />
      <ScrollIntro />
      <div id="after-intro" tabIndex={-1} className="scroll-mt-24" />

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

      <section id="ownership" className="scroll-mt-24 bg-bathysmal text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            tone="dark"
            eyebrow="Effortless Ownership"
            title="Autograph Collection Managed"
            italic="own the Residence. live the resort."
            body="You own your Residence outright and use it personally whenever you choose. Outside of your personal stays, it operates seamlessly as part of Marriott’s Autograph Collection hotel — professional operations, guest services, front desk, housekeeping, maintenance, security, and hospitality standards fully managed for you. Zero landlord headaches. Pure turnkey coastal ownership."
          />

          <div className="mt-14 grid gap-px bg-white/10 md:grid-cols-2">
            {OWNERSHIP_PILLARS.map((pillar) => (
              <article key={pillar.title} className="bg-bathysmal-mid px-6 py-8 md:px-8 md:py-10">
                <h3 className="font-serif text-2xl text-ivory md:text-3xl">{pillar.title}</h3>
                <p className="mt-4 text-sm leading-7 text-ivory/78 md:text-[0.95rem]">{pillar.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-12">
            <p className="text-[11px] uppercase tracking-[0.24em] text-champagne">Why Own at The Beachmaker</p>
            <div className="mt-6 grid gap-6 border border-white/10 p-6 md:grid-cols-4 md:gap-0 md:p-0">
              {STAT_STRIP.map((item, index) => (
                <div
                  key={`why-${item.label}`}
                  className={`md:px-6 md:py-8 ${index > 0 ? "border-t border-white/10 md:border-l md:border-t-0" : ""}`}
                >
                  <p className="font-serif text-4xl text-goldsands">{item.value}</p>
                  <p className="mt-3 text-sm leading-6 text-ivory/80">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-linen-deep/60 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Path to Ownership"
              title="A Seamless Path"
              italic="to ownership"
              body="Five clear milestones — from Residence selection to turnkey coastal living — so a serious buyer always knows what comes next."
            />
            <InquireButton
              className="cta-gold mt-8 inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]"
            >
              Begin the conversation
            </InquireButton>
          </div>
          <ol className="space-y-0">
            {PROCESS_STEPS.map((item, index) => (
              <li
                key={item.step}
                className={`grid gap-4 border-ink/10 py-8 md:grid-cols-[5.5rem_1fr] md:gap-8 ${
                  index === 0 ? "border-t" : "border-t"
                }`}
              >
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
              The earliest owners of The Beachmaker are welcomed into the Founders Club — an exclusive membership with
              tangible privileges: premier Residence selection, a luxury furniture package included, and full access to
              every resort amenity.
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

      <section id="residences" className="scroll-mt-24 bg-linen px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Residences"
            title="Five Residence types,"
            italic="one Gulf Coast address"
            body="King, Double Queen, Cabana, One-Bedroom Villa, and Hospitality Residences. Review renderings and parchment-presented floor plans, then inquire for current availability."
          />
          <div id="floor-plans" className="mt-12 scroll-mt-28">
            <ResidencesExplorer />
          </div>
        </div>
      </section>

      <section id="level-8" className="scroll-mt-24 bg-linen-deep/55 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Level 8"
            title="Private Residences"
            italic="above the Residence floors"
            body="Ten private homes — Units 801 through 810 — with 2,180–2,986 SF interiors, balconies up to 1,474 SF, Wolf / Cove / Kohler / Electrolux finishes, and three Design Poole interior schemes."
          />
          <div className="mt-12">
            <Level8Showcase />
          </div>
        </div>
      </section>

      <section id="amenities" className="scroll-mt-24 bg-bathysmal px-5 py-20 text-ivory md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne">Amenities</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">
            Resort life,
            <span className="mt-1 block italic text-goldsands">everyday</span>
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {AMENITIES.map((amenity) => (
              <article key={amenity.title}>
                <div className="relative aspect-[16/10] overflow-hidden bg-bathysmal-mid">
                  <Image
                    src={amenity.images[0].src}
                    alt={amenity.images[0].alt}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover"
                  />
                  <div className="scrim-editorial absolute inset-0 opacity-70" />
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5">
                    <h3 className="font-serif text-2xl text-ivory">{amenity.title}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-ivory/78">{amenity.body}</p>
              </article>
            ))}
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
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Madeira Beach"
              title="Stay. Play."
              italic="Relax away."
              body="Located just a mile from John's Pass — shops, restaurants, bars, family adventures, watersports, and fishing. With nearly four million visitors each year, Madeira Beach is one of Florida's treasured coastal communities."
            />
            <Link href="/area" className="mt-6 inline-block text-xs uppercase tracking-[0.18em] text-bronze">
              Explore the area
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ParallaxFrame
              src="/images/beach-sunset.webp"
              alt="Sunset over the Gulf of Mexico from a white-sand Madeira Beach shoreline"
              className="col-span-2 aspect-[16/9]"
              sizes="(min-width: 1024px) 45vw, 100vw"
              intensity={8}
            >
              <div className="scrim-editorial absolute inset-0 opacity-50" />
              <p className="absolute bottom-4 left-4 z-10 text-[11px] uppercase tracking-[0.18em] text-ivory">
                John&apos;s Pass · one mile
              </p>
            </ParallaxFrame>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="/images/beach-day.webp"
                alt="Bright daytime white-sand beach and turquoise Gulf water"
                fill
                sizes="25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="/images/beach-dune-path.webp"
                alt="Sandy path through sea oats and dunes leading to the Gulf beach"
                fill
                sizes="25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 bg-linen-deep/40 px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Questions buyers" italic="ask first" />
          <div className="mt-10">
            <FaqList items={FAQS} />
          </div>
        </div>
      </section>

      <section id="inquire" className="scroll-mt-24 border-t border-ink/10 bg-linen px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <SectionHeading
            eyebrow="Inquire"
            title="Begin with a"
            italic="private conversation"
            body="Tell us whether you are considering a Residence, a Level 8 private home, or Founders Club. Pricing and availability are confirmed directly."
          />
          <div className="border border-ink/15 bg-ivory/40 p-6 md:p-8">
            <InquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
