import type { Metadata } from "next";
import { CartClient } from "@/components/shop/CartClient";

export const metadata: Metadata = { title: "Basket", robots: { index: false } };

export default function CartPage() {
  return (
    <section className="container-x py-10 sm:py-14">
      <h1 className="h-display text-3xl text-brand-navy sm:text-4xl">Your basket</h1>
      <div className="mt-8"><CartClient /></div>
    </section>
  );
}
