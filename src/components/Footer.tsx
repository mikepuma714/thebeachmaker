import Image from "next/image";
import Link from "next/link";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { InquireButton } from "@/components/InquireButton";
import { EXPLORE_LINKS } from "@/lib/seo";
import { NAV, SITE_NAME } from "@/lib/site";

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
        <p className="font-serif text-[clamp(2.75rem,12vw,8rem)] leading-[0.9] tracking-tight text-ivory/95">
          Beachmaker
        </p>
        <p className="mt-4 max-w-xl font-serif text-xl italic text-ivory/90 md:text-2xl">
          The glamour of your everyday
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <InquireButton className="cta-gold inline-flex px-6 py-3 text-xs uppercase tracking-[0.2em]">
            Inquire
          </InquireButton>
          <p className="text-sm text-ivory/80">{SITE_NAME} · Madeira Beach, Florida</p>
        </div>

        {/* Photographic footprints arrive as the shoreline journey ends */}
        <div className="mt-12 flex items-end gap-8 opacity-70" aria-hidden="true">
          <img
            src="/images/brand/footprint-left.png"
            alt=""
            className="h-14 w-auto -rotate-[18deg]"
          />
          <img
            src="/images/brand/footprint-right.png"
            alt=""
            className="mb-3 h-14 w-auto rotate-[14deg]"
          />
          <img
            src="/images/brand/footprint-01.png"
            alt=""
            className="h-14 w-auto -rotate-[10deg]"
          />
        </div>

        <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 md:grid-cols-2">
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
            <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/70">Ownership Guides</p>
            <div className="mt-4 grid grid-cols-1 gap-3 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <Link key={item.href} href={item.href} className="text-ivory/85 hover:text-white">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/15 bg-[#1D252D]/95">
        <div className="mx-auto max-w-7xl space-y-4 px-5 py-8 md:px-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/70">Florida disclosure</p>
          <ComplianceNotice tone="footer" />
          <p className="pt-2 text-[12px] text-ivory/75">© CENTURY 21 Beggins Enterprises. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
