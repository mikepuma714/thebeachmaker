import Image from "next/image";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { InquireButton } from "@/components/InquireButton";
import { InquiryForm } from "@/components/InquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { Level8Showcase } from "@/components/Level8Showcase";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";
import { ScrollIntro } from "@/components/ScrollIntro";
import { SectionHeading } from "@/components/SectionHeading";
import {
  AMENITIES,
  AT_A_GLANCE,
  FAQS,
  FOUNDERS_PRIVILEGES,
  PROCESS_STEPS,
  SITE_NAME,
  siteUrl,
} from "@/lib/site";

export default function HomePage() {
  const residence = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: SITE_NAME,
    description:
      "Preconstruction Autograph Collection Residences in Madeira Beach, Florida, with 161 exclusive residences and 10 Level 8 private homes.",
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

      <section className="border-b border-bathysmal/10 bg-linen">
        <div className="mx-auto grid max-w-7xl gap-px bg-bathysmal/10 md:grid-cols-4">
          {AT_A_GLANCE.map((item) => (
            <div key={item.label} className="bg-linen px-6 py-8 md:px-8">
              <p className="text-[11px] uppercase tracking-[0.2em] text-goldsands">{item.label}</p>
              <p className="mt-3 font-serif text-2xl text-bathysmal">{item.value}</p>
              <p className="mt-2 text-sm text-bathysmal/70">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-bathysmal text-linen">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-[0.9fr_1.1fr] md:px-8 md:py-28">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-roseate">Founders Club</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
              Be one of the few.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-linen/75">
              The earliest owners of The Beachmaker are welcomed into the Founders Club, an exclusive membership for those who arrive first.
            </p>
            <InquireButton
              interest="Founders Club"
              className="mt-8 inline-flex bg-linen px-6 py-3 text-xs uppercase tracking-[0.2em] text-bathysmal hover:bg-white"
            >
              Register interest
            </InquireButton>
          </div>
          <div className="grid gap-6">
            {FOUNDERS_PRIVILEGES.map((item, index) => (
              <div key={item.title} className="border-t border-white/15 pt-5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-roseate">0{index + 1}</p>
                <h3 className="mt-2 font-serif text-2xl">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-linen/75">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="residences" className="scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Residences"
            title="Five suite types,"
            italic="one Gulf Coast address"
            body="King Suite, Double Queen Suite, Cabana Suite, 1 Bedroom Villa Suite, and Hospitality Suite. Review renderings and floor plans, then inquire for current availability."
          />
          <div id="floor-plans" className="mt-12 scroll-mt-28">
            <ResidencesExplorer />
          </div>
        </div>
      </section>

      <section id="level-8" className="scroll-mt-24 bg-linen-deep/40 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Level 8"
            title="Private homes"
            italic="above the residence floors"
            body="Ten private residences, Units 801 through 810, with three interior schemes: Whitewashed Driftwood, Forest Storm, and Sand Comber."
          />
          <div className="mt-12">
            <Level8Showcase />
          </div>
        </div>
      </section>

      <section className="px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Ownership"
            title="A seamless path"
            italic="to ownership"
            body="A clear process guides you from selecting a residence to completing your ownership journey."
          />
          <ol className="mt-12 grid gap-6 md:grid-cols-5">
            {PROCESS_STEPS.map((item) => (
              <li key={item.step} className="border-t border-bathysmal/20 pt-5">
                <p className="font-serif text-2xl text-goldsands">{item.step}</p>
                <h3 className="mt-3 font-serif text-xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-bathysmal/70">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="amenities" className="scroll-mt-24 bg-bathysmal px-5 py-20 text-linen md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-roseate">Amenities</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">Resort life, everyday</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {AMENITIES.map((amenity) => (
              <article key={amenity.title}>
                <div className="relative aspect-[16/10] overflow-hidden bg-bathysmal">
                  <Image
                    src={amenity.images[0].src}
                    alt={amenity.images[0].alt}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="mt-4 font-serif text-2xl">{amenity.title}</h3>
                <p className="mt-2 text-sm leading-6 text-linen/75">{amenity.body}</p>
              </article>
            ))}
          </div>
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
            <Link href="/area" className="mt-6 inline-block text-xs uppercase tracking-[0.18em] text-derecho">
              Explore the area
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="relative col-span-2 aspect-[16/9] overflow-hidden">
              <Image
                src="/images/beach-sunset.webp"
                alt="Sunset over the Gulf of Mexico from a white-sand Madeira Beach shoreline"
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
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

      <section id="faq" className="scroll-mt-24 px-5 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Questions buyers" italic="ask first" />
          <div className="mt-10">
            <FaqList items={FAQS} />
          </div>
        </div>
      </section>

      <section id="inquire" className="scroll-mt-24 border-t border-bathysmal/10 px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <SectionHeading
            eyebrow="Inquire"
            title="Begin with a"
            italic="private conversation"
            body="Tell us whether you are considering a resort residence, a Level 8 private home, or Founders Club. Pricing and availability are confirmed directly."
          />
          <div className="border border-bathysmal/15 p-6 md:p-8">
            <InquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
