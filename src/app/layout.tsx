import type { Metadata } from "next";
import { DM_Sans, Libre_Baskerville } from "next/font/google";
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

const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-baskerville",
  display: "swap",
  // Prevent size-adjusted fallback from painting a second ghosted glyph layer
  adjustFontFallback: false,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "The Beachmaker, Autograph Collection Residences | Madeira Beach",
    template: "%s | The Beachmaker",
  },
  description: ENTITY_DEFINITION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "The Beachmaker, Autograph Collection Residences",
    description:
      "161 Resort Residences with 90 personal-use days and Autograph Collection hotel management, plus 10 Private Penthouse Residences in Madeira Beach — one mile from John's Pass.",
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
    title: "The Beachmaker, Autograph Collection Residences",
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
    <html lang="en" className={`${baskerville.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-linen font-sans text-ink">
        <JsonLd data={organization} />
        <InquiryProvider>
          <SmoothScroll />
          <SiteLoader />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <InquiryModal />
          <ConciergeChat />
        </InquiryProvider>
      </body>
    </html>
  );
}
