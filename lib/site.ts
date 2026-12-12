/**
 * Everything the site says about the business, in one place. The store's
 * live details (hours, phone) are also read from the database at run time;
 * these are the fallbacks and the values used for SEO.
 */

export const SITE = {
  name: "Mobile & Print",
  tagline: "Repair it. Print it. Grab a coffee.",
  description:
    "Mobile & Print is a one-stop shop in downtown Bakersfield for everyday tech, printing and office needs: cell phone repair, phone accessories, printing, copying and scanning, office supplies, and fresh coffee — all under one roof.",
  url: "https://mobileandprint.com",
  operator: "T A Infrastructure Inc.",
  phone: "(661) 516-4190",
  phoneHref: "tel:+16615164190",
  address: {
    line1: "1415 18th Street, Suite 120",
    city: "Bakersfield",
    state: "CA",
    zip: "93301",
  },
  timeZone: "America/Los_Angeles",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=1415+18th+Street+Suite+120+Bakersfield+CA+93301",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=1415+18th+Street+Suite+120+Bakersfield+CA+93301",
  mapsEmbed: "https://maps.google.com/maps?q=1415%2018th%20Street%2C%20Suite%20120%2C%20Bakersfield%2C%20CA%2093301&z=16&output=embed",
  developer: { name: "Md Anisur Rahman Chowdhury", url: "https://marcbd.com" },
} as const;

export const ADDRESS_ONE_LINE = `${SITE.address.line1}, ${SITE.address.city}, ${SITE.address.state} ${SITE.address.zip}`;

/** Day keys as the database stores them, Monday first. */
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type DayKey = (typeof DAYS)[number];

export const DAY_NAMES: Record<DayKey, string> = {
  Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday",
};

export type Hours = Record<DayKey, string>;

export const DEFAULT_HOURS: Hours = {
  Mon: "8 AM – 5 PM",
  Tue: "8 AM – 5 PM",
  Wed: "8 AM – 5 PM",
  Thu: "8 AM – 5 PM",
  Fri: "8 AM – 8 PM",
  Sat: "11 AM – 8 PM",
  Sun: "Closed",
};

export const NAV = [
  { href: "/repairs/", label: "Phone Repair" },
  { href: "/print/", label: "Print & Copy" },
  { href: "/shop/", label: "Shop" },
  { href: "/office/", label: "Office & Accessories" },
  { href: "/cafe/", label: "Coffee" },
  { href: "/about/", label: "About" },
  { href: "/locations/", label: "Locations" },
] as const;
