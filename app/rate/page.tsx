import type { Metadata } from "next";
import { Suspense } from "react";
import { RateClient } from "@/components/RateClient";

export const metadata: Metadata = {
  title: "How did we do?",
  description: "Rate your visit to Mobile & Print.",
  robots: { index: false, follow: false },
};

/** Reached from a link in an email or text; the token in the link is the key. */
export default function Page() {
  return (
    <section className="container-x py-12 sm:py-16">
      <Suspense fallback={<div className="mx-auto h-64 max-w-xl animate-pulse rounded-[28px] bg-slate-100" />}>
        <RateClient />
      </Suspense>
    </section>
  );
}
