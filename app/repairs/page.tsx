import type { Metadata } from "next";
import Link from "next/link";
import { BatteryCharging, Camera, CalendarCheck, Plug, Smartphone, Speaker, Wrench } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { RepairFinder } from "@/components/RepairFinder";
import { Reveal, SpotlightCard } from "@/components/Motion";
import { DepthStack, Gallery } from "@/components/Photo";
import { PHOTOS, REPAIR_CAPTIONS, REPAIR_PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Cell Phone Repair in Bakersfield",
  description:
    "Screen, battery, charging port, camera and speaker repair for iPhone, Samsung Galaxy, Google Pixel, Motorola and more — at Mobile & Print, downtown Bakersfield.",
  alternates: { canonical: "/repairs/" },
};

const COMMON = [
  { icon: Smartphone, title: "Cracked or dead screen", body: "Budget LCD, aftermarket OLED or OLED matching the original — you choose the quality and the price." },
  { icon: BatteryCharging, title: "Battery that won't last", body: "A new battery fitted and the old cell disposed of safely." },
  { icon: Plug, title: "Won't charge", body: "Loose or dead charging port cleaned or replaced." },
  { icon: Camera, title: "Blurry or black camera", body: "Front (selfie) and rear camera modules replaced." },
  { icon: Speaker, title: "Can't hear calls", body: "Earpiece, loudspeaker and proximity sensor replacements." },
  { icon: Wrench, title: "Something else", body: "Back glass, buttons, MagSafe and more — tell us what's happening." },
];

export default function RepairsPage() {
  return (
    <>
      <PageHero eyebrow={<><Wrench className="h-3.5 w-3.5" /> Cell phone repair</>} title="Fix your phone, downtown"
        aside={
          <DepthStack
            className="mx-auto hidden h-[22rem] w-full max-w-lg lg:block"
            photos={[
              { src: PHOTOS.repairIphone.src, alt: PHOTOS.repairIphone.alt, className: "right-0 top-0 h-[60%] w-[70%]", depth: 20, rotate: 4 },
              { src: PHOTOS.repairBench.src, alt: PHOTOS.repairBench.alt, className: "bottom-0 left-0 h-[62%] w-[74%] z-10", depth: 44, rotate: -3 },
            ]}
          />
        }
      >
        Screens, batteries, charging ports, cameras, speakers and more — for Apple, Samsung, Google, Motorola and other brands. Find your phone below and book in a minute.
      </PageHero>

      <section className="container-x py-16 lg:py-20">
        <Reveal>
          <RepairFinder />
        </Reveal>
      </section>

      <section className="bg-slate-50 py-16 lg:py-24">
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Common repairs</span>
            <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-4xl">What we fix most</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMMON.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.05}>
                <SpotlightCard className="h-full rounded-3xl border border-slate-200 bg-white p-7 shadow-card">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-orange/10 text-brand-orange"><c.icon className="h-6 w-6" /></span>
                  <h3 className="h-display mt-5 text-xl text-brand-navy">{c.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{c.body}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-16 max-w-2xl">
            <span className="eyebrow">At the bench</span>
            <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-4xl">Precision work, up close</h2>
          </Reveal>
          <Gallery
            className="mt-8 grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:grid-cols-4 sm:gap-4"
            photos={REPAIR_PHOTOS.map((p, i) => ({ src: p.src, alt: p.alt, caption: REPAIR_CAPTIONS[i], span: ["col-span-2 row-span-2", "", "", "", ""][i] }))}
          />
          <Reveal className="mt-12 text-center">
            <Link href="/book/" className="btn-primary !px-8 !py-4 text-base"><CalendarCheck className="h-5 w-5" /> Book a repair</Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
