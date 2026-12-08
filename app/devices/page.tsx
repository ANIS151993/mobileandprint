import type { Metadata } from "next";
import { Smartphone } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { DeviceIndex } from "@/components/DeviceIndex";
import { buildDevices } from "@/lib/build-data";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Devices We Repair",
  description: "Every phone model Mobile & Print repairs in downtown Bakersfield — iPhone, Samsung Galaxy, Google Pixel, Motorola and more.",
  alternates: { canonical: "/devices/" },
};

export default async function DevicesPage() {
  const devices = await buildDevices();
  return (
    <>
      <PageHero eyebrow={<><Smartphone className="h-3.5 w-3.5" /> Devices we repair</>} title={`${devices.length.toLocaleString("en-US")} phone models, one bench`} photo={PHOTOS.repairIphone.src}>
        Find your phone for the repairs we do on it, and book in a minute.
      </PageHero>
      <section className="container-x py-12 sm:py-16">
        <DeviceIndex devices={devices.map((d) => ({ slug: d.slug, brand: d.brand, series: d.series, model: d.model }))} />
      </section>
    </>
  );
}
