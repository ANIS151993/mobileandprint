import Link from "next/link";
import {
  ArrowRight, BatteryCharging, CalendarCheck, Coffee, Copy, Headphones, MapPin, Paperclip, Phone, Printer,
  ScanLine, ShieldCheck, Smartphone, Sparkles, Store, Timer, Wrench,
} from "lucide-react";
import { Marquee, Reveal, SpotlightCard } from "@/components/Motion";
import { OpenBadge } from "@/components/OpenBadge";
import { RepairFinder } from "@/components/RepairFinder";
import { PriceBoard } from "@/components/PriceBoard";
import { HeroPosters } from "@/components/HeroPosters";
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
    img: "/images/phone-repair.webp",
    cta: "Find your repair",
    span: "lg:col-span-2 lg:row-span-2",
    tone: "from-brand-blue to-brand-navy",
  },
  {
    href: "/print/",
    icon: Printer,
    title: "Printing, copying & scanning",
    body: "Black & white or colour, letter to 11×17, scans to email or USB, fax, lamination and binding.",
    img: "/images/print-copy.webp",
    cta: "See print prices",
    span: "lg:col-span-2",
    tone: "from-brand-orange to-brand-red",
  },
  {
    href: "/office/",
    icon: Paperclip,
    title: "Office supplies & accessories",
    body: "Paper, pens, folders and the everyday desk basics — plus phone cases, chargers and cables.",
    img: "/images/office-supplies.webp",
    cta: "What we stock",
    span: "",
    tone: "from-brand-yellow to-brand-orange",
  },
  {
    href: "/cafe/",
    icon: Coffee,
    title: "Coffee & drinks",
    body: "Espresso, lattes, drip coffee and cold drinks — something good while you wait.",
    img: null,
    cta: "See the menu",
    span: "",
    tone: "from-[#6b3f1d] to-[#2a1608]",
  },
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
          <HeroPosters />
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
              <SpotlightCard className={`h-full rounded-[28px] bg-gradient-to-br ${s.tone} text-white shadow-glow`} color="rgba(255,255,255,0.16)">
                <Link href={s.href} className="flex h-full flex-col">
                  {s.img && (
                    <div className={`relative overflow-hidden ${s.href === "/repairs/" ? "h-64 lg:h-auto lg:min-h-[18rem] lg:flex-1" : s.span ? "h-56" : "h-44"}`}>
                      <img src={s.img} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_30%] transition duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    </div>
                  )}
                  <div className={`flex flex-col p-6 sm:p-7 ${s.href === "/repairs/" ? "" : "flex-1"}`}>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 backdrop-blur"><s.icon className="h-5 w-5" /></span>
                    <h3 className="h-display mt-4 text-2xl">{s.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/80">{s.body}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold">
                      {s.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </SpotlightCard>
            </Reveal>
          ))}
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

      {/* ============ Visit ============ */}
      <section className="bg-slate-50 py-20 lg:py-28">
        <div className="container-x">
          <VisitCard />
        </div>
      </section>
    </>
  );
}
