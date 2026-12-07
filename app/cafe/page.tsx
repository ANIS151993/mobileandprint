import type { Metadata } from "next";
import { Coffee, CupSoda, Cookie, Timer } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PriceBoard } from "@/components/PriceBoard";
import { Reveal } from "@/components/Motion";
import { OpenBadge } from "@/components/OpenBadge";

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
      <section className="relative overflow-hidden bg-[#1c0f06] text-white">
        <div aria-hidden className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-orange/30 blur-[120px]" />
        <div aria-hidden className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-[#8b5a2b]/40 blur-[120px]" />
        <PageHeroInner />
      </section>

      <section className="container-x py-16 lg:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <Reveal key={h.title} delay={i * 0.05}>
              <div className="h-full rounded-3xl border border-amber-900/10 bg-brand-cream p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#6b3f1d] text-amber-100"><h.icon className="h-5 w-5" /></span>
                <h2 className="h-display mt-4 text-lg text-[#2a1608]">{h.title}</h2>
                <p className="mt-1.5 text-sm text-[#5b4636]">{h.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-brand-cream py-16 lg:py-24">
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

function PageHeroInner() {
  return (
    <div className="container-x relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.2fr,0.8fr]">
      <div>
        <Reveal><span className="eyebrow-dark"><Coffee className="h-3.5 w-3.5" /> Coffee &amp; drinks</span></Reveal>
        <Reveal delay={0.05}><h1 className="h-display mt-5 text-4xl leading-[1.05] sm:text-6xl">Fresh coffee, right downtown</h1></Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-xl text-lg text-white/75">Stop in for an espresso on the way to work, or a latte while we fix your phone.</p>
        </Reveal>
        <Reveal delay={0.15}><div className="mt-6"><OpenBadge dark /></div></Reveal>
      </div>
      <Reveal delay={0.15} className="hidden justify-center lg:flex">
        <div className="relative grid h-64 w-64 place-items-center rounded-full bg-gradient-to-br from-[#8b5a2b] to-[#3a1f0c] shadow-2xl shadow-black/50">
          <Coffee className="h-28 w-28 text-amber-100" strokeWidth={1.4} />
          {[0, 1, 2].map((i) => (
            <span key={i} className="absolute -top-6 h-14 w-2 animate-floaty rounded-full bg-white/20 blur-sm" style={{ left: `${40 + i * 10}%`, animationDelay: `${i * 0.8}s` }} />
          ))}
        </div>
      </Reveal>
    </div>
  );
}
