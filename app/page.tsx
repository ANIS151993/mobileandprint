import Link from "next/link";
import {
  ArrowRight, BatteryCharging, CalendarCheck, Check, Coffee, Copy, CupSoda, Headphones, MapPin, Paperclip, Phone, Printer,
  ScanLine, ShieldCheck, Smartphone, Sparkles, Store, Timer, Wrench,
} from "lucide-react";
import { Marquee, Reveal, SpotlightCard } from "@/components/Motion";
import { OpenBadge } from "@/components/OpenBadge";
import { RepairFinder } from "@/components/RepairFinder";
import { PriceBoard } from "@/components/PriceBoard";
import { HeroCollage } from "@/components/HeroCollage";
import { LiveStats } from "@/components/LiveStats";
import { Gallery, ParallaxPhoto, PhotoRibbon, TiltCard } from "@/components/Photo";
import { PHOTOS, REPAIR_CAPTIONS, REPAIR_PHOTOS } from "@/lib/photos";
import { VisitCard } from "@/components/VisitCard";
import { SITE } from "@/lib/site";

const STRIP = [
  { icon: Smartphone, text: "Screen repair" },
  { icon: BatteryCharging, text: "Battery replacement" },
  { icon: Printer, text: "Colour & B/W printing" },
  { icon: Copy, text: "Copies while you wait" },
  { icon: ScanLine, text: "Scan & fax" },
  { icon: Paperclip, text: "Office supplies" },
  { icon: Headphones, text: "Chargers, cases & cables" },
  { icon: Coffee, text: "Fresh coffee" },
];

const SERVICES = [
  {
    href: "/repairs/",
    icon: Wrench,
    title: "Cell phone repair",
    body: "Cracked screens, tired batteries, loose charging ports, cameras, speakers and more — for Apple, Samsung, Google, Motorola and others.",
    img: PHOTOS.repairBench.src,
    cta: "Find your repair",
    span: "lg:col-span-2 lg:row-span-2 min-h-[26rem] lg:min-h-[36rem]",
    tag: "Book online",
  },
  {
    href: "/print/",
    icon: Printer,
    title: "Printing, copying & scanning",
    body: "Black & white or colour, letter to 11×17, scans to email or USB, fax, lamination and binding.",
    img: PHOTOS.printCopier.src,
    cta: "See print prices",
    span: "lg:col-span-2 min-h-[20rem]",
    tag: "Walk-in",
  },
  {
    href: "/office/",
    icon: Paperclip,
    title: "Office supplies & accessories",
    body: "Paper, pens and desk basics — plus phone cases, chargers and cables.",
    img: PHOTOS.officeFlatlay.sm,
    cta: "What we stock",
    span: "min-h-[20rem]",
    tag: null,
  },
  {
    href: "/cafe/",
    icon: Coffee,
    title: "Coffee & drinks",
    body: "Espresso, lattes and cold drinks — something good while you wait.",
    img: PHOTOS.cafePour.sm,
    cta: "See the menu",
    span: "min-h-[20rem]",
    tag: null,
  },
] as const;

const BENCH = [
  "You choose the part quality — and the price that goes with it",
  "We confirm the price with you before any work starts",
  "Print, shop or grab a coffee while you wait",
  "Old batteries disposed of safely",
] as const;

const STEPS = [
  { icon: Smartphone, title: "Tell us what's wrong", body: "Pick your phone and the repair online, or just walk in." },
  { icon: CalendarCheck, title: "We confirm", body: "We call to confirm the time and the price before any work starts." },
  { icon: Timer, title: "Grab a coffee", body: "Bring your phone in at the booked time — print, shop or sip while we work." },
] as const;

const WHY = [
  { icon: Store, title: "One stop, one trip", body: "Fix your phone, print your documents and pick up supplies in a single visit." },
  { icon: ShieldCheck, title: "Straight answers", body: "We tell you the price and the part quality up front, so you choose what fits." },
  { icon: Sparkles, title: "Fast, friendly service", body: "A downtown shop that knows its neighbours — no ticket numbers, no runaround." },
  { icon: MapPin, title: "Downtown Bakersfield", body: "On 18th Street in the heart of downtown — easy to reach on foot from nearby offices." },
] as const;

export default function HomePage() {
  return (
    <>
      {/* ============ Hero ============ */}
      <section className="relative overflow-hidden bg-brand-navy text-white">
        <div aria-hidden className="grid-bg absolute inset-0" />
        <div aria-hidden className="absolute -left-32 top-10 h-[28rem] w-[28rem] rounded-full bg-brand-blue/50 blur-[120px]" />
        <div aria-hidden className="absolute -bottom-40 right-0 h-[26rem] w-[26rem] rounded-full bg-brand-orange/25 blur-[120px]" />
        {/* The logo's swoosh, as a slow orbit behind the hero. */}
        <svg aria-hidden viewBox="0 0 800 800" className="absolute -right-48 -top-24 hidden h-[56rem] w-[56rem] animate-spinslow opacity-40 lg:block">
          <defs>
            <linearGradient id="sw" x1="0" x2="1">
              <stop offset="0" stopColor="#E5252A" stopOpacity="0" />
              <stop offset=".5" stopColor="#E5252A" />
              <stop offset="1" stopColor="#F26B1D" stopOpacity=".1" />
            </linearGradient>
          </defs>
          <ellipse cx="400" cy="400" rx="380" ry="190" transform="rotate(-24 400 400)" fill="none" stroke="url(#sw)" strokeWidth="6" />
          <ellipse cx="400" cy="400" rx="350" ry="170" transform="rotate(-24 400 400)" fill="none" stroke="url(#sw)" strokeWidth="2" />
        </svg>

        <div className="container-x relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr,1fr] lg:py-28">
          <div>
            <Reveal>
              <span className="eyebrow-dark"><MapPin className="h-3.5 w-3.5" /> Downtown Bakersfield · All under one roof</span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="h-display mt-6 text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">
                Repair it.<br />
                Print it.<br />
                <span className="text-shine">Grab a coffee.</span>
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
                Cell phone repair, accessories, printing, copying, scanning, office supplies and fresh coffee — fast, friendly service in one downtown stop.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/book/" className="btn-primary !px-7 !py-4 text-base">
                  <CalendarCheck className="h-5 w-5" /> Book a repair
                </Link>
                <Link href="/print/" className="btn-ghost !px-7 !py-4 text-base">
                  <Printer className="h-5 w-5" /> Print & copy prices
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-white/70">
                <OpenBadge dark />
                <a href={SITE.phoneHref} className="inline-flex items-center gap-2 font-semibold text-white hover:text-brand-yellow">
                  <Phone className="h-4 w-4" /> {SITE.phone}
                </a>
              </div>
            </Reveal>
          </div>
          <HeroCollage />
        </div>

        <div className="relative border-t border-white/10 bg-white/[0.03] py-5">
          <Marquee>
            {STRIP.map(({ icon: Icon, text }) => (
              <span key={text} className="inline-flex items-center gap-2.5 whitespace-nowrap text-sm font-semibold text-white/80">
                <Icon className="h-4 w-4 text-brand-yellow" /> {text}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* ============ Services bento ============ */}
      <section className="container-x py-20 lg:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">What we do</span>
          <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-5xl">Everything you need, in one stop</h2>
          <p className="mt-4 text-lg text-slate-600">Drop off your phone, print the paperwork and pick up what the office ran out of — without driving across town.</p>
        </Reveal>
        <div className="mt-14 grid gap-5 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Reveal key={s.href} delay={i * 0.06} className={s.span}>
              <TiltCard className="h-full rounded-[28px]" max={5}>
                <Link href={s.href} className="relative flex h-full flex-col justify-end overflow-hidden rounded-[28px] bg-brand-navy text-white shadow-glow">
                  <img src={s.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-110" />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/60 to-brand-navy/0 transition duration-500 group-hover:via-brand-navy/70" />
                  {s.tag && (
                    <span className="absolute left-5 top-5 rounded-full bg-brand-yellow px-3 py-1 text-xs font-black uppercase tracking-wider text-brand-navy">{s.tag}</span>
                  )}
                  <div className="relative p-6 sm:p-7">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 backdrop-blur"><s.icon className="h-5 w-5" /></span>
                    <h3 className={`h-display mt-4 ${i === 0 ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{s.title}</h3>
                    <p className="mt-2 max-w-md text-[15px] leading-relaxed text-white/80">{s.body}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-navy transition group-hover:bg-brand-orange group-hover:text-white">
                      {s.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ Live numbers over a photo ============ */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <ParallaxPhoto src={PHOTOS.printPrinting.src} className="!absolute inset-0" strength={80} />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-brand-navy/95 via-brand-navy/80 to-brand-blue/70" />
        <div className="container-x relative">
          <Reveal className="max-w-2xl text-white">
            <span className="eyebrow-dark"><Sparkles className="h-3.5 w-3.5" /> Live from our counter</span>
            <h2 className="h-display mt-4 text-3xl sm:text-5xl">A lot fits under one roof</h2>
            <p className="mt-4 text-lg text-white/75">These numbers come straight from the shop&rsquo;s own system — the same list our technicians and cashiers use.</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10">
            <LiveStats />
          </Reveal>
        </div>
      </section>

      {/* ============ The repair bench ============ */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.85fr,1.15fr] lg:items-center">
          <Reveal>
            <span className="eyebrow"><Wrench className="h-3.5 w-3.5" /> At the repair bench</span>
            <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-5xl">Careful hands, the right tools</h2>
            <p className="mt-4 text-lg text-slate-600">
              Repairs are done right here at our bench, with precision tools and the part quality you pick.
            </p>
            <ul className="mt-8 space-y-3">
              {BENCH.map((b) => (
                <li key={b} className="flex gap-3 text-slate-700">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-orange/15 text-brand-orange"><Check className="h-4 w-4" /></span>
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book/" className="btn-primary"><CalendarCheck className="h-4 w-4" /> Book a repair</Link>
              <Link href="/repairs/" className="btn-outline">All repairs</Link>
            </div>
          </Reveal>
          <Gallery
            className="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:grid-cols-3 sm:gap-4"
            photos={REPAIR_PHOTOS.map((p, i) => ({
              src: p.src,
              alt: p.alt,
              caption: REPAIR_CAPTIONS[i],
              span: ["col-span-2 row-span-2", "", "", "sm:col-span-2", ""][i],
            }))}
          />
        </div>
      </section>

      {/* ============ Repair finder ============ */}
      <section className="relative bg-gradient-to-b from-slate-50 to-white py-20 lg:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr,1.2fr] lg:items-start">
          <Reveal className="lg:sticky lg:top-32">
            <span className="eyebrow">Phone repair</span>
            <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-5xl">Book your repair in three taps</h2>
            <p className="mt-4 text-lg text-slate-600">Choose your phone, choose the repair, pick a time. We call to confirm and quote before we touch a thing.</p>
            <ol className="mt-8 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-blue text-white shadow-lg shadow-brand-blue/25">
                    <s.icon className="h-5 w-5" />
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-brand-yellow text-[11px] font-black text-brand-navy">{i + 1}</span>
                  </span>
                  <div>
                    <h3 className="font-bold text-brand-navy">{s.title}</h3>
                    <p className="text-sm text-slate-600">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.1}>
            <RepairFinder compact />
          </Reveal>
        </div>
      </section>

      {/* ============ Coffee band ============ */}
      <section className="relative overflow-hidden bg-[#1c0f06] text-white">
        <ParallaxPhoto src={PHOTOS.cafeInterior.src} className="!absolute inset-0" strength={90} imgClassName="opacity-60" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#1c0f06] via-[#1c0f06]/80 to-transparent" />
        <div className="container-x relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <Reveal>
            <span className="eyebrow-dark"><Coffee className="h-3.5 w-3.5" /> The coffee bar</span>
            <h2 className="h-display mt-4 text-4xl sm:text-6xl">Wait with a<br /><span className="text-shine">fresh latte.</span></h2>
            <p className="mt-5 max-w-lg text-lg text-white/75">
              Espresso, cappuccino, lattes and cold drinks — made while we fix your phone or finish your print job.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                { icon: Coffee, t: "Espresso & lattes" },
                { icon: CupSoda, t: "Iced & cold drinks" },
                { icon: Timer, t: "Made to order" },
              ].map(({ icon: I, t }) => (
                <span key={t} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
                  <I className="h-4 w-4 text-brand-yellow" /> {t}
                </span>
              ))}
            </div>
            <Link href="/cafe/" className="btn-primary mt-8">See the coffee menu <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
          <div className="relative hidden h-[28rem] lg:block">
            {[
              { p: PHOTOS.cafeLatte, c: "left-0 top-6 h-64 w-56 -rotate-6", d: 0 },
              { p: PHOTOS.cafeIced, c: "right-6 top-0 h-72 w-60 rotate-3", d: 0.1 },
              { p: PHOTOS.cafeCappuccino, c: "bottom-0 left-28 h-56 w-64 rotate-2", d: 0.2 },
            ].map(({ p, c, d }) => (
              <Reveal key={p.src} delay={d} className={`absolute ${c}`}>
                <TiltCard className="h-full w-full rounded-3xl" max={10}>
                  <img src={p.sm} alt={p.alt} loading="lazy" className="h-full w-full rounded-3xl border-4 border-white/90 object-cover shadow-2xl shadow-black/50" />
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Price board ============ */}
      <section className="relative overflow-hidden bg-brand-ink py-20 text-white lg:py-28">
        <div aria-hidden className="grid-bg absolute inset-0 opacity-70" />
        <div className="container-x relative">
          <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow-dark"><Printer className="h-3.5 w-3.5" /> Today&rsquo;s price board</span>
              <h2 className="h-display mt-4 text-3xl sm:text-5xl">Printing, copying &amp; coffee — clear prices</h2>
              <p className="mt-4 text-lg text-white/70">Straight from our counter&rsquo;s price list — it updates here whenever our prices do.</p>
            </div>
            <Link href="/print/" className="btn-ghost shrink-0">Full price list <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
          <div className="mt-12">
            <PriceBoard departments={["printing", "cafe"]} dark limitPerCategory={5} />
          </div>
        </div>
      </section>

      {/* ============ Why us ============ */}
      <section className="container-x py-20 lg:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Why Mobile &amp; Print</span>
          <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-5xl">Fast, friendly, and right downtown</h2>
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.06}>
              <SpotlightCard className="h-full rounded-3xl border border-slate-200 bg-white p-7 shadow-card" color="rgba(27,71,160,0.10)">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-blue/10 text-brand-blue"><w.icon className="h-6 w-6" /></span>
                <h3 className="h-display mt-5 text-xl text-brand-navy">{w.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{w.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ A look around ============ */}
      <section className="overflow-hidden pb-20 lg:pb-28">
        <Reveal className="container-x mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow">A look around</span>
            <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-4xl">Repairs, prints, supplies &amp; coffee</h2>
          </div>
          <Link href="/contact/" className="btn-outline shrink-0"><MapPin className="h-4 w-4" /> Get directions</Link>
        </Reveal>
        <PhotoRibbon
          photos={[PHOTOS.repairIphone, PHOTOS.printPrinter, PHOTOS.cafeLatte, PHOTOS.accBright, PHOTOS.repairBoard, PHOTOS.officeClips, PHOTOS.cafeColdbrew, PHOTOS.printCards].map((p) => ({ src: p.sm, alt: p.alt }))}
        />
        <PhotoRibbon
          reverse
          className="mt-4"
          photos={[PHOTOS.cafeEspresso, PHOTOS.repairTools, PHOTOS.printPaper, PHOTOS.accCases, PHOTOS.cafeMachine, PHOTOS.officeNotes, PHOTOS.repairSolder, PHOTOS.printCopier].map((p) => ({ src: p.sm, alt: p.alt }))}
        />
      </section>

      {/* ============ Visit ============ */}
      <section className="bg-slate-50 py-20 lg:py-28">
        <div className="container-x">
          <VisitCard />
        </div>
      </section>
    </>
  );
}
