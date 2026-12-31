import Image from "next/image";
import Link from "next/link";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { InquireButton } from "@/components/InquireButton";
import { LeadOptInNotice } from "@/components/LeadOptInNotice";
import { EXPLORE_LINKS } from "@/lib/seo";
import { TEXT_INSTANT_SMS_HREF, TEXT_PHONE_DISPLAY } from "@/lib/site-contact";
import { NAV, SITE_SHORT } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-bathysmal text-ivory">
      <div className="absolute inset-0">
        <Image
          src="/images/exterior-gulf-side-sunset-hero.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-35"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bathysmal via-bathysmal/85 to-bathysmal/70" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24 lg:pr-28">
        <Image
          src="/images/brand/logo-lockup-gold.png"
          alt="The Beachmaker — Madeira Beach"
          width={678}
          height={480}
          className="h-20 w-auto object-contain object-left md:h-28"
        />
        <p className="mt-6 max-w-xl font-serif text-xl italic text-ivory/90 md:text-2xl">
          The glamour of your everyday
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <InquireButton className="cta-gold inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
            Inquire
          </InquireButton>
          <a
            href={TEXT_INSTANT_SMS_HREF}
            className="inline-flex min-h-11 items-center border border-ivory/40 px-5 text-xs uppercase tracking-[0.18em] text-ivory/90 hover:bg-white/10"
          >
            Text With Us · {TEXT_PHONE_DISPLAY}
          </a>
          <p className="text-sm text-ivory/80">{SITE_SHORT} · Madeira Beach, Florida</p>
        </div>

        <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 md:grid-cols-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/70">Site</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="text-ivory/85 hover:text-white">
                  {item.label}
                </Link>
              ))}
              <Link href="/inquire" className="text-ivory/85 hover:text-white">
                Inquire
              </Link>
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/70">Guides</p>
            <div className="mt-4 grid grid-cols-1 gap-3 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <Link key={item.href} href={item.href} className="text-ivory/85 hover:text-white">
                  {item.label}
                </Link>
              ))}
              <Link href="/insights" className="text-ivory/85 hover:text-white">
                All guides
              </Link>
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/70">Area</p>
            <div className="mt-4 grid grid-cols-1 gap-3 text-sm">
              <Link href="/area" className="text-ivory/85 hover:text-white">
                Madeira Beach &amp; John&apos;s Pass
              </Link>
              <Link href="/madeira-beach-short-term-rentals" className="text-ivory/85 hover:text-white">
                Madeira Beach &amp; STRs
              </Link>
              <Link href="/#guides" className="text-ivory/85 hover:text-white">
                Buyer guides
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 max-w-2xl">
          <LeadOptInNotice className="text-ivory/65" />
        </div>
      </div>

      <div className="site-footer-end relative z-10 border-t border-white/15 bg-[#1D252D]/95">
        <div className="mx-auto max-w-7xl space-y-4 px-5 py-8 md:px-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/70">Florida disclosure</p>
          <ComplianceNotice tone="footer" />
          <p className="pt-2 text-[12px] text-ivory/75">© CENTURY 21 Beggins Enterprises. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
