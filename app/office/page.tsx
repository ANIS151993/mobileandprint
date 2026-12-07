import type { Metadata } from "next";
import Link from "next/link";
import { BatteryCharging, Cable, FolderOpen, Headphones, NotebookPen, Paperclip, PenLine, Shield, Smartphone, Usb, Watch } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PriceBoard } from "@/components/PriceBoard";
import { Reveal, SpotlightCard } from "@/components/Motion";
import { SITE } from "@/lib/site";
import { Gallery, ParallaxPhoto } from "@/components/Photo";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Office Supplies & Phone Accessories",
  description:
    "Paper, pens, folders and desk basics, plus phone cases, screen protectors, chargers, cables and power banks at Mobile & Print, downtown Bakersfield.",
  alternates: { canonical: "/office/" },
};

const OFFICE = [
  { icon: FolderOpen, title: "Paper & folders", body: "Printer paper, envelopes, folders and binders." },
  { icon: PenLine, title: "Pens & markers", body: "Pens, pencils, highlighters and markers." },
  { icon: NotebookPen, title: "Notebooks & pads", body: "Notebooks, sticky notes and legal pads." },
  { icon: Paperclip, title: "Desk basics", body: "Staples, clips, tape and the small things that run out." },
  { icon: Usb, title: "USB & storage", body: "USB drives for your files and prints." },
];

const PHONE = [
  { icon: Smartphone, title: "Phone cases" },
  { icon: Shield, title: "Screen & lens protectors" },
  { icon: Cable, title: "Charging cables" },
  { icon: BatteryCharging, title: "Chargers & power banks" },
  { icon: Headphones, title: "Earbuds & audio" },
  { icon: Watch, title: "Watch straps & guards" },
];

export default function OfficePage() {
  return (
    <>
      <PageHero eyebrow={<><Paperclip className="h-3.5 w-3.5" /> Office · Accessories</>} title="Office supplies & phone accessories" photo={PHOTOS.officeFlatlay.src} photoPosition="70% 50%">
        The everyday basics for the desk and the phone — pick them up while you print, or while we fix your phone.
      </PageHero>

      <section className="container-x py-16 lg:py-20">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">Office supplies</span>
          <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-4xl">Ran out? We&rsquo;ve got it.</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {OFFICE.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.05}>
              <SpotlightCard className="h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-card" color="rgba(253,185,19,0.18)">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-yellow/20 text-[#b07d00]"><o.icon className="h-5 w-5" /></span>
                <h3 className="h-display mt-4 text-lg text-brand-navy">{o.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{o.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
        <Gallery
          className="mt-10 grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:grid-cols-4 sm:gap-4"
          photos={[
            { src: PHOTOS.officeFlatlay.src, alt: PHOTOS.officeFlatlay.alt, caption: "Desk basics", span: "col-span-2 row-span-2" },
            { src: PHOTOS.officeNotes.sm, full: PHOTOS.officeNotes.src, alt: PHOTOS.officeNotes.alt, caption: "Sticky notes & highlighters", span: "row-span-2" },
            { src: PHOTOS.officeClips.sm, full: PHOTOS.officeClips.src, alt: PHOTOS.officeClips.alt, caption: "Clips & fasteners" },
            { src: PHOTOS.printPaper.sm, full: PHOTOS.printPaper.src, alt: PHOTOS.printPaper.alt, caption: "Paper & card" },
          ]}
        />
        <div className="mt-10">
          <PriceBoard departments={["office"]} emptyNote="Stock changes often — pop in or call us to check we have what you need." />
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand-navy py-16 text-white lg:py-24">
        <ParallaxPhoto src={PHOTOS.accBright.src} className="!absolute inset-0" strength={70} imgClassName="opacity-50" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-blue/50" />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <span className="eyebrow-dark">Phone accessories</span>
            <h2 className="h-display mt-4 text-3xl sm:text-4xl">Cases, chargers, cables &amp; more</h2>
            <p className="mt-3 text-white/70">For iPhone, Samsung Galaxy, Google Pixel, Motorola and more — we&rsquo;ll help you find the one that fits.</p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {PHONE.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.04}>
                <div className="flex h-full flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur transition hover:-translate-y-1 hover:bg-white/10">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-brand-yellow"><p.icon className="h-6 w-6" /></span>
                  <span className="text-sm font-semibold">{p.title}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 grid gap-4 sm:grid-cols-2">
            {[PHOTOS.accCases, PHOTOS.accBright].map((p) => (
              <div key={p.src} className="group overflow-hidden rounded-3xl border border-white/10">
                <img src={p.sm} alt={p.alt} loading="lazy" className="h-56 w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
            ))}
          </Reveal>
          <Reveal className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={SITE.phoneHref} className="btn-primary">Call to check stock</a>
            <Link href="/contact/" className="btn-ghost">Visit the shop</Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
