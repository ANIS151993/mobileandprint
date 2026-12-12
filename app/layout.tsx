import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/archivo";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveChat } from "@/components/LiveChat";
import { AnnouncementBar } from "@/components/SiteNotices";
import { SITE } from "@/lib/site";
import "./globals.css";


export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — Phone Repair, Printing & Coffee in Bakersfield`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  keywords: [
    "phone repair Bakersfield", "cell phone screen repair", "printing Bakersfield", "copy shop downtown Bakersfield",
    "scanning and fax", "office supplies", "coffee downtown Bakersfield", "Mobile & Print",
  ],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Mobile & Print — cell phone repair and accessories" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: [{ url: "/favicon.ico" }, { url: "/icon.png", type: "image/png" }], apple: "/apple-icon.png" },
  authors: [{ name: SITE.developer.name, url: SITE.developer.url }],
};

export const viewport: Viewport = { themeColor: "#0A1633", width: "device-width", initialScale: 1 };

/** Local-business details for search engines. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ElectronicsStore"],
  name: SITE.name,
  description: SITE.description,
  url: SITE.url,
  telephone: "+1-661-516-4190",
  image: `${SITE.url}/og.jpg`,
  logo: `${SITE.url}/icon.png`,
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.address.line1,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.state,
    postalCode: SITE.address.zip,
    addressCountry: "US",
  },
  parentOrganization: { "@type": "Organization", name: SITE.operator },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "08:00", closes: "17:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "08:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "11:00", closes: "20:00" },
  ],
  hasMap: SITE.mapsUrl,
  areaServed: "Bakersfield, CA",
  slogan: SITE.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-brand-blue">
          Skip to content
        </a>
        <AnnouncementBar />
        <SiteHeader />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
        <LiveChat />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
