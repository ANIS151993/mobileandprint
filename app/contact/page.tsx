import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { VisitCard } from "@/components/VisitCard";
import { ADDRESS_ONE_LINE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Visit Us — Hours & Directions",
  description: `Mobile & Print, ${ADDRESS_ONE_LINE}. Open Mon–Thu 8 AM–5 PM, Fri 8 AM–8 PM, Sat 11 AM–8 PM. Call (661) 516-4190.`,
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow={<><MapPin className="h-3.5 w-3.5" /> Visit us</>} title="Find us downtown">
        {ADDRESS_ONE_LINE}. Walk in any time we&rsquo;re open — or call ahead and we&rsquo;ll have things ready.
      </PageHero>
      <section className="container-x py-16 lg:py-20">
        <VisitCard />
      </section>
    </>
  );
}
