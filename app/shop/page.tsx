import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ShopClient } from "@/components/shop/ShopClient";
import { UsedPhones } from "@/components/shop/UsedPhones";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Shop Phones, Laptops, Consoles & Accessories",
  description:
    "Buy phones, laptops, gaming consoles, phone accessories and office supplies from Mobile & Print in downtown Bakersfield — delivered, or picked up in store.",
  alternates: { canonical: "/shop/" },
};

export default function ShopPage() {
  return (
    <>
      <PageHero eyebrow={<><ShoppingBag className="h-3.5 w-3.5" /> Online shop</>} title="Phones, laptops, consoles & more" photo={PHOTOS.accBright.src} photoPosition="70% 50%">
        Shop online and have it delivered, or pick it up from the store in downtown Bakersfield. Prices and stock come straight from our counter.
      </PageHero>
      <section className="container-x py-10 sm:py-14">
        <ShopClient />
        <UsedPhones />
      </section>
    </>
  );
}
