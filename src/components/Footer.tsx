import Image from "next/image";
import Link from "next/link";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { EXPLORE_LINKS } from "@/lib/seo";
import { NAV, SITE_NAME } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-bathysmal text-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.1fr_1fr_1fr] md:px-8">
        <div>
          <Image
            src="/images/brand/logo-full-white.png"
            alt="The Beachmaker Autograph Collection Residences"
            width={220}
            height={139}
            className="h-auto w-[180px]"
          />
          <p className="mt-5 max-w-md font-serif text-lg italic text-goldsands">The glamour of your everyday</p>
          <p className="mt-3 text-sm text-ivory/90">{SITE_NAME}</p>
          <p className="text-sm text-ivory/90">Madeira Beach, Florida</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#94795D]">Site</p>
          <div className="mt-4 grid grid-cols-1 gap-3 text-sm">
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
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#94795D]">Ownership Guides</p>
          <div className="mt-4 grid grid-cols-1 gap-3 text-sm">
            {EXPLORE_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="text-ivory/85 hover:text-white">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/15 bg-[#1D252D]">
        <div className="mx-auto max-w-7xl space-y-4 px-5 py-8 md:px-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#94795D]">Florida disclosure</p>
          <ComplianceNotice tone="footer" />
          <p className="pt-2 text-[12px] text-ivory/75">© CENTURY 21 Beggins Enterprises. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
