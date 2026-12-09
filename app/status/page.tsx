import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { StatusClient } from "@/components/StatusClient";

export const metadata: Metadata = {
  title: "Repair, Booking & Order Status",
  description: "Check the status of your Mobile & Print repair, repair booking or online order.",
  alternates: { canonical: "/status/" },
};

export default function StatusPage() {
  return (
    <>
      <PageHero eyebrow={<><PackageSearch className="h-3.5 w-3.5" /> Status</>} title="Where's my repair or order?">
        Enter your ticket number, booking reference or order number, with the phone number or email you gave us.
      </PageHero>
      <section className="container-x py-12 sm:py-16"><StatusClient /></section>
    </>
  );
}
