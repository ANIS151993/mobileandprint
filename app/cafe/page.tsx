import type { Metadata } from "next";
import { Coffee, CupSoda, Cookie, Timer } from "lucide-react";
import { PriceBoard } from "@/components/PriceBoard";
import { Reveal } from "@/components/Motion";
import { OpenBadge } from "@/components/OpenBadge";
import { PageHero } from "@/components/PageHero";
import { Gallery, ParallaxPhoto } from "@/components/Photo";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Coffee & Drinks",
  description: "Espresso, lattes, cappuccino, drip coffee, tea and cold drinks at Mobile & Print in downtown Bakersfield.",
  alternates: { canonical: "/cafe/" },
};

const HIGHLIGHTS = [
  { icon: Coffee, title: "Espresso bar", body: "Espresso, americano, cappuccino and lattes." },
  { icon: CupSoda, title: "Cold drinks", body: "Chilled drinks from the fridge." },
  { icon: Cookie, title: "Snacks", body: "Something small to go with it." },
  { icon: Timer, title: "While you wait", body: "Enjoy it while we print or repair." },
];

export default function CafePage() {
  return (
    <>
      <PageHero tone="coffee" photo={PHOTOS.cafePour.src} photoPosition="60% 50%" eyebrow={<><Coffee className="h-3.5 w-3.5" /> Coffee &amp; drinks</>} title="Fresh coffee, right downtown">
        Stop in for an espresso on the way to work, or a latte while we fix your phone.
        <div className="mt-6"><OpenBadge dark /></div>
      </PageHero>

      <section className="container-x py-16 lg:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <Reveal key={h.title} delay={i * 0.05}>
              <div className="h-full rounded-3xl border border-amber-900/10 bg-brand-cream p-6 transition duration-300 hover:-translate-y-1 hover:shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#6b3f1d] text-amber-100"><h.icon className="h-5 w-5" /></span>
                <h2 className="h-display mt-4 text-lg text-[#2a1608]">{h.title}</h2>
                <p className="mt-1.5 text-sm text-[#5b4636]">{h.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-16 lg:pb-24">
        <Gallery
          className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:grid-cols-4 sm:gap-4"
          photos={[
            { src: PHOTOS.cafeLatte.src, alt: PHOTOS.cafeLatte.alt, caption: "Lattes", span: "col-span-2 row-span-2" },
            { src: PHOTOS.cafeIced.sm, full: PHOTOS.cafeIced.src, alt: PHOTOS.cafeIced.alt, caption: "Iced coffee", span: "row-span-2" },
            { src: PHOTOS.cafeEspresso.sm, full: PHOTOS.cafeEspresso.src, alt: PHOTOS.cafeEspresso.alt, caption: "Espresso" },
            { src: PHOTOS.cafeColdbrew.sm, full: PHOTOS.cafeColdbrew.src, alt: PHOTOS.cafeColdbrew.alt, caption: "Cold brew" },
            { src: PHOTOS.cafeCappuccino.sm, full: PHOTOS.cafeCappuccino.src, alt: PHOTOS.cafeCappuccino.alt, caption: "Cappuccino", span: "col-span-2" },
            { src: PHOTOS.cafeMachine.sm, full: PHOTOS.cafeMachine.src, alt: PHOTOS.cafeMachine.alt, caption: "The espresso bar", span: "col-span-2" },
          ]}
        />
      </section>

      <section className="relative overflow-hidden bg-brand-cream py-16 lg:py-24">
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <span className="eyebrow !border-amber-900/15 !bg-amber-900/5 !text-[#6b3f1d]">Menu</span>
            <h2 className="h-display mt-4 text-3xl text-[#2a1608] sm:text-5xl">Today&rsquo;s coffee menu</h2>
          </Reveal>
          <div className="mt-10">
            <PriceBoard departments={["cafe"]} emptyNote="Ask at the counter for today's coffee menu." />
          </div>
        </div>
      </section>
    </>
  );
}
