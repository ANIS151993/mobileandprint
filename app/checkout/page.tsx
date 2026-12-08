import type { Metadata } from "next";
import { CheckoutClient } from "@/components/shop/CheckoutClient";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <section className="container-x py-10 sm:py-14">
      <h1 className="h-display text-3xl text-brand-navy sm:text-4xl">Checkout</h1>
      <div className="mt-8"><CheckoutClient /></div>
    </section>
  );
}
