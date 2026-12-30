import type { Metadata } from "next";
import { Barlow_Condensed, Manrope } from "next/font/google";
import { ConciergeChat } from "@/components/ConciergeChat";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InquiryModal } from "@/components/InquiryModal";
import { InquiryProvider } from "@/components/InquiryProvider";
import { JsonLd } from "@/components/JsonLd";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SiteLoader } from "@/components/v2/SiteLoader";
import { ENTITY_DEFINITION, SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

/** Stand-in for Halvar Engschrift until licensed .woff2 lands in /public/fonts. */
const halvarStandIn = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-halvar-standin",
  display: "swap",
  adjustFontFallback: false,
});

/** Stand-in for Ridley Grotesk until licensed .woff2 lands in /public/fonts. */
const ridleyStandIn = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ridley-standin",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "The Beachmaker, Marriott Branded Residences | Madeira Beach",
    template: "%s | The Beachmaker",
  },
  description: ENTITY_DEFINITION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "The Beachmaker, Marriott Branded Residences",
    description:
      "161 Resort Residences with 90 personal-use days and expertly managed, effortless ownership, plus 10 Private Penthouse Residences in Madeira Beach — one mile from John's Pass.",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/exterior-gulf-side-sunset-hero.webp",
        width: 1200,
        height: 630,
        alt: "Gulf-side sunset view of The Beachmaker Residences in Madeira Beach",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Beachmaker, Marriott Branded Residences",
    description:
      "161 Resort Residences and 10 Private Penthouse Residences in Madeira Beach, Florida.",
    images: ["/images/exterior-gulf-side-sunset-hero.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organization = {
    "@context": "https://schema.org",
    "@type": ["Organization", "Resort"],
    name: SITE_NAME,
    url: siteUrl(),
    logo: `${siteUrl()}/images/brand/logo-full-dark.png`,
    description: ENTITY_DEFINITION,
    areaServed: "Madeira Beach, FL",
  };

  return (
    <html
      lang="en"
      className={`${halvarStandIn.variable} ${ridleyStandIn.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-linen font-sans text-ink">
        <JsonLd data={organization} />
        <InquiryProvider>
          <SmoothScroll />
          {/* La Vida–style scroll root: on touch, SmoothScroll enables is-touch-scroll
              so this box becomes the ScrollTrigger scroller with pinType:fixed. */}
          <div id="page-scroll" className="page-scroll">
            <SiteLoader />
            <Header />
            <main id="main">{children}</main>
            <Footer />
          </div>
          <InquiryModal />
          <ConciergeChat />
        </InquiryProvider>
      </body>
    </html>
  );
}
