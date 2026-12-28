import type { Metadata } from "next";
import { DM_Sans, Libre_Baskerville } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InquiryModal } from "@/components/InquiryModal";
import { InquiryProvider } from "@/components/InquiryProvider";
import { JsonLd } from "@/components/JsonLd";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-baskerville",
  display: "swap",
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
  description:
    "The Beachmaker, Autograph Collection Residences in Madeira Beach, Florida. 161 exclusive Residences and 10 Level 8 private homes — deeded ownership with Autograph Collection hotel management outside personal stays.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "The Beachmaker, Autograph Collection Residences",
    description:
      "161 exclusive residences and 10 Level 8 private homes in Madeira Beach, Florida. The glamour of your everyday.",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/hero-poster.webp",
        width: 1920,
        height: 1080,
        alt: "Golden-hour aerial of The Beachmaker resort from the Gulf side at sunset",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Beachmaker, Autograph Collection Residences",
    description:
      "161 exclusive residences and 10 Level 8 private homes in Madeira Beach, Florida.",
    images: ["/images/hero-poster.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organization = {
    "@context": "https://schema.org",
    "@type": ["Organization", "RealEstateAgent"],
    name: SITE_NAME,
    url: siteUrl(),
    logo: `${siteUrl()}/images/brand/logo-full-dark.png`,
    areaServed: "Madeira Beach, FL",
  };

  return (
    <html lang="en" className={`${baskerville.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-linen font-sans text-ink">
        <JsonLd data={organization} />
        <InquiryProvider>
          <SmoothScroll />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <InquiryModal />
        </InquiryProvider>
      </body>
    </html>
  );
}
