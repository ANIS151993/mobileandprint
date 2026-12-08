import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { StatusClient } from "@/components/StatusClient";

export const metadata: Metadata = {
  title: "Order & Booking Status",
  description: "Check the status of your Mobile & Print online order or repair booking.",
  alternates: { canonical: "/status/" },
};

export default function StatusPage() {
  return (
    <>
      <PageHero eyebrow={<><PackageSearch className="h-3.5 w-3.5" /> Status</>} title="Where's my order or repair?">
        Enter your order number or booking reference, with the phone number or email you used.
      </PageHero>
      <section className="container-x py-12 sm:py-16"><StatusClient /></section>
    </>
  );
}
