import type { Metadata } from "next";
import { Cpu } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PartsClient } from "@/components/PartsClient";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Repair Parts in Stock",
  description: "Phone repair parts on the shelf at Mobile & Print in downtown Bakersfield — screens, batteries, charging ports and more. Book your repair online.",
  alternates: { canonical: "/parts/" },
};

export default function PartsPage() {
  return (
    <>
      <PageHero eyebrow={<><Cpu className="h-3.5 w-3.5" /> Repair parts</>} title="Parts on our shelf today" photo={PHOTOS.repairBoard.src}>
        Screens, batteries, ports and more, ready for your repair. The list comes straight from our stock, so if it&rsquo;s here, we have it.
      </PageHero>
      <section className="container-x py-10 sm:py-14">
        <PartsClient />
      </section>
    </>
  );
}
