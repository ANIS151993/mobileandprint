import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemClient } from "@/components/shop/ItemClient";

export const metadata: Metadata = {
  title: "Product",
  description: "Product details from the Mobile & Print online shop.",
  robots: { index: false },
};

export default function ItemPage() {
  return (
    <section className="container-x py-10 sm:py-14">
      <Suspense fallback={<div className="h-[32rem] animate-pulse rounded-[28px] bg-slate-100" />}>
        <ItemClient />
      </Suspense>
    </section>
  );
}
