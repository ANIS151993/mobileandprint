import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { LocationsClient } from "@/components/LocationsClient";
import { SpecialNotice } from "@/components/SiteNotices";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Store Locations",
  description: "Mobile & Print stores: address, live opening hours, directions and phone numbers.",
  alternates: { canonical: "/locations/" },
};

export default function LocationsPage() {
  return (
    <>
      <PageHero eyebrow={<><MapPin className="h-3.5 w-3.5" /> Locations</>} title="Find a Mobile & Print store" photo={PHOTOS.cafeInterior.src}>
        Live opening hours, directions and phone numbers for every store.
      </PageHero>
      <section className="container-x py-12 sm:py-16"><SpecialNotice className="mb-8" /><LocationsClient /></section>
    </>
  );
}
