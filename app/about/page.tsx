import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Coffee, HeartHandshake, Paperclip, Printer, Wrench } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Motion";
import { SITE } from "@/lib/site";
import { TiltCard } from "@/components/Photo";
import { PHOTOS } from "@/lib/photos";
import { ShopPhotos } from "@/components/SiteNotices";

export const metadata: Metadata = {
  title: "About Us",
  description: "Mobile & Print is a one-stop shop in downtown Bakersfield for everyday tech, printing and office needs, operated by T A Infrastructure Inc.",
  alternates: { canonical: "/about/" },
};

const PILLARS = [
  { icon: Wrench, label: "Phone repair", href: "/repairs/", img: PHOTOS.repairBench.src },
  { icon: Printer, label: "Print, copy & scan", href: "/print/", img: PHOTOS.printCopier.sm },
  { icon: Paperclip, label: "Office supplies", href: "/office/", img: PHOTOS.officeFlatlay.sm },
  { icon: Coffee, label: "Coffee & drinks", href: "/cafe/", img: PHOTOS.cafeLatte.sm },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow={<><HeartHandshake className="h-3.5 w-3.5" /> About us</>} title="One stop for everyday tech, print & office needs" photo={PHOTOS.cafeInterior.src} photoPosition="50% 40%">
        Fast, friendly service under one roof in downtown Bakersfield.
      </PageHero>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1.1fr,0.9fr] lg:py-24">
        <Reveal className="space-y-5 text-lg leading-relaxed text-slate-700">
          <p>
            <strong className="text-brand-navy">Mobile &amp; Print</strong> is a one-stop shop in downtown Bakersfield for everyday tech, printing and office needs.
          </p>
          <p>
            We repair cell phones — screens, batteries, charging ports and more — and sell phone accessories, chargers and cases. We also offer printing, copying and scanning, office supplies, and fresh coffee and beverages.
          </p>
          <p>It&rsquo;s all under one roof, with fast, friendly service.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/book/" className="btn-primary">Book a repair</Link>
            <Link href="/contact/" className="btn-outline">Visit us</Link>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
          {PILLARS.map((p) => (
            <TiltCard key={p.label} className="aspect-square rounded-3xl" max={10}>
              <Link href={p.href} className="relative flex h-full flex-col justify-end overflow-hidden rounded-3xl p-5 text-white shadow-glow">
                <img src={p.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/30 to-transparent" />
                <p.icon className="relative h-7 w-7 text-brand-yellow" strokeWidth={1.8} />
                <span className="h-display relative mt-2 text-lg">{p.label}</span>
              </Link>
            </TiltCard>
          ))}
        </Reveal>
      </section>

      <ShopPhotos title="Our store and team" />

      <section className="bg-slate-50 py-16">
        <Reveal className="container-x flex flex-col items-center gap-5 text-center">
          <img src="/images/mp-mark.png" alt="Mobile & Print logo" className="h-20 w-auto" width={97} height={80} />
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-500">
            <Building2 className="h-4 w-4" /> Mobile &amp; Print is operated by {SITE.operator}
          </p>
        </Reveal>
      </section>
    </>
  );
}
