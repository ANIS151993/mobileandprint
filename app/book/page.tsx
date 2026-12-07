import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarCheck, Phone } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { BookingForm } from "@/components/BookingForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Repair",
  description: "Book a cell phone repair at Mobile & Print, downtown Bakersfield. Pick your phone and the repair; we call to confirm the time and price.",
  alternates: { canonical: "/book/" },
};

export default function BookPage() {
  return (
    <>
      <PageHero eyebrow={<><CalendarCheck className="h-3.5 w-3.5" /> Book a repair</>} title="Tell us about your phone">
        Takes about a minute. We call you to confirm the time and the price before any work starts. Rather talk?{" "}
        <a href={SITE.phoneHref} className="inline-flex items-center gap-1 font-semibold text-brand-yellow underline-offset-4 hover:underline">
          <Phone className="h-4 w-4" /> {SITE.phone}
        </a>
      </PageHero>
      <section className="container-x py-10 sm:py-14">
        <Suspense fallback={<div className="h-[40rem] animate-pulse rounded-[28px] bg-slate-100" />}>
          <BookingForm />
        </Suspense>
      </section>
    </>
  );
}
