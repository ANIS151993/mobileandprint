"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform, type PanInfo } from "framer-motion";
import {
  ArrowRight, BadgeCheck, CalendarCheck, ChevronLeft, ChevronRight, Coffee, MapPin, Paperclip, Phone, Printer,
  Smartphone, Sparkles, Wrench, type LucideIcon,
} from "lucide-react";
import { HeroSearch } from "./HeroSearch";
import { OpenBadge } from "./OpenBadge";
import { loadDevices, loadMenu, money, type MenuItem } from "@/lib/api";
import { PHOTOS } from "@/lib/photos";
import { SITE } from "@/lib/site";

type Key = "repair" | "print" | "office" | "cafe";

interface Slide {
  key: Key;
  tab: string;
  short: string;
  icon: LucideIcon;
  word: string;
  body: string;
  photo: string;
  photoAlt: string;
  inset: string;
  insetAlt: string;
  cta: { href: string; label: string };
  alt: { href: string; label: string };
  accent: string;
  glow: string;
}

const SLIDES: Slide[] = [
  {
    key: "repair",
    tab: "Phone repair",
    short: "Repair",
    icon: Wrench,
    word: "phone repair",
    body: "Screens, batteries, charging ports, cameras and more for Apple, Samsung, Google and Motorola. You choose the part quality; we confirm the price before any work starts.",
    photo: PHOTOS.repairBench.src,
    photoAlt: PHOTOS.repairBench.alt,
    inset: PHOTOS.repairIphone.src,
    insetAlt: PHOTOS.repairIphone.alt,
    cta: { href: "/book/", label: "Book a repair" },
    alt: { href: "/repairs/", label: "All repairs" },
    accent: "from-brand-orange to-brand-red",
    glow: "bg-brand-orange/30",
  },
  {
    key: "print",
    tab: "Print & copy",
    short: "Print",
    icon: Printer,
    word: "printing & copies",
    body: "Office printing and copying while you wait — black & white or colour, letter, legal and 11×17. Scan to email or USB, fax, lamination and binding.",
    photo: PHOTOS.printPrinting.src,
    photoAlt: PHOTOS.printPrinting.alt,
    inset: PHOTOS.printPrinter.sm,
    insetAlt: PHOTOS.printPrinter.alt,
    cta: { href: "/print/", label: "See print prices" },
    alt: { href: "/contact/", label: "Get directions" },
    accent: "from-brand-sky to-[#7cc0ff]",
    glow: "bg-brand-sky/30",
  },
  {
    key: "office",
    tab: "Office & accessories",
    short: "Office",
    icon: Paperclip,
    word: "office supplies",
    body: "Paper, pens, folders and desk basics — plus phone cases, screen protectors, chargers and cables to fit your phone.",
    photo: PHOTOS.officeFlatlay.src,
    photoAlt: PHOTOS.officeFlatlay.alt,
    inset: PHOTOS.accBright.sm,
    insetAlt: PHOTOS.accBright.alt,
    cta: { href: "/office/", label: "What we stock" },
    alt: { href: SITE.phoneHref, label: "Call to check stock" },
    accent: "from-brand-yellow to-brand-orange",
    glow: "bg-brand-yellow/25",
  },
  {
    key: "cafe",
    tab: "Coffee",
    short: "Coffee",
    icon: Coffee,
    word: "fresh coffee",
    body: "Espresso, cappuccino, lattes and cold drinks, made to order — enjoy one while we print or fix your phone.",
    photo: PHOTOS.cafePour.src,
    photoAlt: PHOTOS.cafePour.alt,
    inset: PHOTOS.cafeIced.sm,
    insetAlt: PHOTOS.cafeIced.alt,
    cta: { href: "/cafe/", label: "See the menu" },
    alt: { href: "/contact/", label: "Find us" },
    accent: "from-[#f3c48f] to-[#d98b45]",
    glow: "bg-[#c07a3a]/30",
  },
];

/** How long each service stays up before the next one, in ms. */
const DURATION = 6500;

/**
 * The home page hero. Four services: choosing one — a tap, a click, a swipe on
 * the photo, the arrow keys, or simply waiting — changes the headline, photo,
 * live figure and call to action together.
 *
 * Built to behave the same on every device: it advances on phones too (and
 * with "reduce motion" on, just without the zoom), pauses only while a mouse
 * rests on it, loads every photo up front so a change never shows a blank, and
 * keeps 3D tilt to mouse-driven screens.
 */
export function HeroShowcase() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [fine, setFine] = useState(false);
  const [models, setModels] = useState<number | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const s = SLIDES[i]!;

  const go = useCallback((n: number) => setI(((n % SLIDES.length) + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    loadDevices().then((d) => setModels(d.length)).catch(() => {});
    loadMenu().then(setMenu).catch(() => {});
    // Warm every photo so switching never waits on the network.
    for (const x of SLIDES) {
      new Image().src = x.photo;
      new Image().src = x.inset;
    }
    const mq = window.matchMedia?.("(hover: hover) and (pointer: fine)");
    setFine(!!mq?.matches);
  }, []);

  // Advance on a timer that restarts whenever the service changes.
  useEffect(() => {
    if (hover) return;
    const t = window.setTimeout(() => go(i + 1), DURATION);
    return () => window.clearTimeout(t);
  }, [i, hover, go]);

  const fact = useMemo((): { big: string; small: string } => {
    const of = (dep: MenuItem["department"]) => menu.filter((m) => m.department === dep);
    switch (s.key) {
      case "repair":
        return { big: models ? `${models.toLocaleString("en-US")}+` : "600+", small: "phone models we repair" };
      case "print": {
        const bw = of("printing").find((m) => /black.*white.*letter/i.test(m.name));
        return bw ? { big: money(bw.price), small: "B&W letter, per page" } : { big: "While you wait", small: "office printing & copies" };
      }
      case "office":
        return { big: "1 stop", small: "for desk basics & phone gear" };
      case "cafe": {
        const p = of("cafe").map((m) => m.price);
        return p.length ? { big: `from ${money(Math.min(...p))}` , small: "hot drinks, made to order" } : { big: "Fresh", small: "made to order" };
      }
    }
  }, [s.key, models, menu]);

  // Pointer tilt, for mouse-driven screens only.
  const mx = useSpring(0, { stiffness: 60, damping: 16 });
  const my = useSpring(0, { stiffness: 60, damping: 16 });
  const rotY = useTransform(mx, (v) => v * 5);
  const rotX = useTransform(my, (v) => v * -5);
  const insetX = useTransform(mx, (v) => v * -22);
  const insetY = useTransform(my, (v) => v * -22);

  const onSwipe = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -400) go(i + 1);
    else if (info.offset.x > 50 || info.velocity.x > 400) go(i - 1);
  };

  return (
    <section
      className="relative isolate overflow-hidden bg-brand-navy text-white"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest("input, textarea")) return;
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
      aria-roledescription="carousel"
      aria-label="Our services"
    >
      {/* Backdrop: deep navy, a soft glow in the active service's colour, a fine grid. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#1b47a0_0%,transparent_55%),radial-gradient(ellipse_at_bottom_right,#13265a_0%,transparent_60%)]" />
        <AnimatePresence initial={false}>
          <motion.div
            key={s.key}
            className={`absolute right-[-10%] top-[-20%] h-[36rem] w-[36rem] rounded-full blur-[120px] ${s.glow}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          />
        </AnimatePresence>
        <div className="grid-bg absolute inset-0 opacity-40" />
      </div>

      <div className="container-x grid gap-x-16 gap-y-8 pb-10 pt-10 sm:pt-14 lg:grid-cols-[1.02fr,1fr] lg:pb-16 lg:pt-20">
        {/* ---------------- Headline ---------------- */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow-dark"><MapPin className="h-3.5 w-3.5" /> Downtown Bakersfield</span>
            <span className="hidden items-center gap-1.5 text-xs font-semibold text-white/60 sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-brand-yellow" /> Repair it · Print it · Grab a coffee
            </span>
          </div>
          <h1 className="h-display mt-5 text-[clamp(2.1rem,8.6vw,4.1rem)] leading-[1.05]">
            <span className="block">Your one stop for</span>
            <span className="relative block h-[1.2em] overflow-hidden" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={s.word}
                  className={`absolute left-0 top-0 whitespace-nowrap bg-gradient-to-r bg-clip-text pb-1 text-transparent ${s.accent}`}
                  initial={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
                  animate={reduce ? { opacity: 1 } : { y: "0%", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  {s.word}.
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>
        </div>

        {/* ---------------- Photo stage (second on phones, right on laptops) ---------------- */}
        <div className="relative mx-auto w-full max-w-[36rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <motion.div
            style={fine ? { rotateY: rotY, rotateX: rotX, transformPerspective: 1200 } : undefined}
            onPointerMove={(e) => {
              if (!fine || reduce) return;
              const r = e.currentTarget.getBoundingClientRect();
              mx.set((e.clientX - r.left) / r.width - 0.5);
              my.set((e.clientY - r.top) / r.height - 0.5);
            }}
            onPointerLeave={() => {
              mx.set(0);
              my.set(0);
            }}
            className="relative aspect-[4/3] w-full sm:aspect-[4/3.5]"
          >
            {/* Frame — swipe left or right on phones. */}
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              dragMomentum={false}
              onDragEnd={onSwipe}
              className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden rounded-[26px] border border-white/15 bg-brand-ink shadow-[0_30px_90px_-30px_rgba(0,0,0,.75)] active:cursor-grabbing sm:rounded-[30px]"
            >
              <AnimatePresence initial={false}>
                <motion.img
                  key={s.photo}
                  src={s.photo}
                  alt={s.photoAlt}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.1 }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1.02 }}
                  exit={{ opacity: 0 }}
                  transition={{ opacity: { duration: 0.7 }, scale: { duration: DURATION / 1000 + 0.8, ease: "linear" } }}
                />
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/85 via-transparent to-transparent" />

              {/* Caption, arrows and dots */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3 sm:p-5">
                <span className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap rounded-full bg-black/45 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider sm:text-xs">
                  <s.icon className="h-3.5 w-3.5 shrink-0 text-brand-yellow" /> <span className="truncate">{s.tab}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <button type="button" onClick={() => go(i - 1)} aria-label="Previous service" className="grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {SLIDES.map((x, n) => (
                    <button
                      key={x.key}
                      type="button"
                      aria-label={`Show ${x.tab}`}
                      aria-current={n === i}
                      onClick={() => go(n)}
                      className="grid h-9 w-5 place-items-center"
                    >
                      <span className={`block h-2 rounded-full transition-all ${n === i ? "w-5 bg-white" : "w-2 bg-white/45"}`} />
                    </button>
                  ))}
                  <button type="button" onClick={() => go(i + 1)} aria-label="Next service" className="grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </span>
              </div>
            </motion.div>

            {/* Inset photo (tablets and up) */}
            <motion.div style={fine ? { x: insetX, y: insetY } : undefined} className="pointer-events-none absolute -bottom-8 -left-6 hidden w-[36%] lg:block">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={s.inset}
                  src={s.inset}
                  alt=""
                  className="aspect-[4/3] w-full -rotate-3 rounded-2xl border-4 border-white object-cover shadow-2xl shadow-black/50"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                />
              </AnimatePresence>
            </motion.div>

            {/* Live figure from the shop's own system */}
            <div className="pointer-events-none absolute right-3 top-3 w-[9.5rem] rounded-2xl border border-white/30 bg-white p-3 text-brand-navy shadow-2xl shadow-black/40 sm:right-[-1.5rem] sm:top-6 sm:w-[13.5rem] sm:p-4">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="sm:hidden">Live</span>
                <span className="hidden sm:inline">Live from our counter</span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`${s.key}-${fact.big}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                  <p className="h-display mt-1 text-xl sm:mt-1.5 sm:text-3xl">{fact.big}</p>
                  <p className="text-xs text-slate-500 sm:text-sm">{fact.small}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* ---------------- Tabs and details ---------------- */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <div role="tablist" aria-label="Choose a service" className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {SLIDES.map((x, n) => {
              const on = n === i;
              return (
                <button
                  key={x.key}
                  role="tab"
                  aria-selected={on}
                  aria-controls="hero-panel"
                  onClick={() => go(n)}
                  className={`group relative overflow-hidden rounded-xl border px-2 pb-3 pt-2.5 text-left transition sm:px-3 sm:py-3 ${on ? "border-white/30 bg-white/[0.14]" : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]"}`}
                >
                  <x.icon className={`h-5 w-5 transition ${on ? "text-brand-yellow" : "text-white/55"}`} />
                  <span className={`mt-1.5 block text-[12px] font-bold leading-tight sm:mt-2 sm:text-[13px] ${on ? "text-white" : "text-white/70"}`}>
                    <span className="sm:hidden">{x.short}</span>
                    <span className="hidden sm:inline">{x.tab}</span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
                    {on && (
                      <motion.span
                        key={`${x.key}-${hover ? "h" : "r"}-${i}`}
                        className={`block h-full bg-gradient-to-r ${x.accent}`}
                        initial={{ width: hover ? "100%" : "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: hover ? 0 : DURATION / 1000, ease: "linear" }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div id="hero-panel" role="tabpanel" className="relative mt-5 min-h-[11.5rem] sm:min-h-[10.5rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={s.key}
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -6 }}
                transition={{ duration: 0.3 }}
              >
                <p className="max-w-xl text-base leading-relaxed text-white/80 sm:text-[17px]">{s.body}</p>
                {s.key === "repair" ? (
                  <div className="relative z-20 mt-5"><HeroSearch /></div>
                ) : (
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <Link href={s.cta.href} className="btn-primary !px-7 !py-3.5 text-[15px]">
                      {s.cta.label} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link href={s.alt.href} className="btn-ghost !px-7 !py-3.5 text-[15px]">{s.alt.label}</Link>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="relative border-t border-white/10 bg-black/25">
        <div className="container-x flex flex-col gap-4 py-5 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <OpenBadge dark />
            <a href={SITE.phoneHref} className="inline-flex items-center gap-2 font-semibold text-white hover:text-brand-yellow">
              <Phone className="h-4 w-4 text-brand-yellow" /> {SITE.phone}
            </a>
            <span className="inline-flex items-center gap-2 text-white/75">
              <MapPin className="h-4 w-4 text-brand-yellow" /> {SITE.address.line1}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-white/70">
            <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-emerald-400" /> Price confirmed before work</span>
            <span className="inline-flex items-center gap-2"><Smartphone className="h-4 w-4 text-emerald-400" /> Walk-ins welcome</span>
            <Link href="/book/" className="inline-flex items-center gap-2 font-semibold text-white hover:text-brand-yellow">
              <CalendarCheck className="h-4 w-4 text-brand-yellow" /> Book online
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
