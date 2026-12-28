import Image from "next/image";
import Link from "next/link";
import { DISCLOSURE, NAV, SITE_NAME } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-bathysmal/10 bg-bathysmal text-linen">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.1fr_1fr] md:px-8">
        <div>
          <Image
            src="/images/brand/logo-full-white.png"
            alt="The Beachmaker Madeira Beach Autograph Collection Hotels logo, white"
            width={220}
            height={139}
            className="h-auto w-[180px]"
          />
          <p className="mt-5 max-w-md font-serif text-lg italic text-roseate">The glamour of your everyday</p>
          <p className="mt-3 text-sm text-linen/70">{SITE_NAME}</p>
          <p className="text-sm text-linen/70">Madeira Beach, Florida</p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-linen/80 hover:text-white">
              {item.label}
            </Link>
          ))}
          <Link href="/faq" className="text-linen/80 hover:text-white">
            FAQ
          </Link>
          <Link href="/inquire" className="text-linen/80 hover:text-white">
            Inquire
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl space-y-3 px-5 py-8 text-[11px] leading-5 text-linen/55 md:px-8">
          {DISCLOSURE.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>© CENTURY 21 Beggins Enterprises. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
