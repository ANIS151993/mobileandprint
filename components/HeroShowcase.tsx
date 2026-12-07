"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight, BadgeCheck, CalendarCheck, Coffee, MapPin, Paperclip, Phone, Printer, Smartphone, Sparkles, Wrench,
  type LucideIcon,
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
    icon: Printer,
    word: "printing & copies",
    body: "Black & white or colour, letter to 11×17. Scan to email or USB, fax, lamination and binding — walk in, no appointment needed.",
    photo: PHOTOS.printWide.src,
    photoAlt: PHOTOS.printWide.alt,
    inset: PHOTOS.printSwatch.sm,
    insetAlt: PHOTOS.printSwatch.alt,
    cta: { href: "/print/", label: "See print prices" },
    alt: { href: "/contact/", label: "Get directions" },
    accent: "from-brand-sky to-brand-blue",
    glow: "bg-brand-sky/30",
  },
  {
    key: "office",
    tab: "Office & accessories",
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

const DURATION = 7000;

/**
 * The home page hero. Four services as tabs: choosing one (or letting it
 * advance on its own) changes the headline, the photo, the live figure from
 * the shop's own system and the call to action together.
 */
export function HeroShowcase() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [models, setModels] = useState<number | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const s = SLIDES[i];

  useEffect(() => {
    loadDevices().then((d) => setModels(d.length)).catch(() => {});
    loadMenu().then(setMenu).catch(() => {});
  }, []);

  // Auto-advance; restarts whenever the tab changes, holds while hovered.
  useEffect(() => {
    if (reduce || paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, reduce]);

  const from = (dep: MenuItem["department"]) => {
    const p = menu.filter((m) => m.department === dep).map((m) => m.price);
    return p.length ? Math.min(...p) : null;
  };

  const fact = useMemo((): { big: string; small: string } => {
    switch (s.key) {
      case "repair":
        return { big: models ? `${models.toLocaleString("en-US")}+` : "600+", small: "phone models we repair" };
      case "print": {
        // The everyday job: a black & white letter page.
        const p = menu.find((m) => m.department === "printing" && /black.*white.*letter/i.test(m.name))?.price ?? from("printing");
        return { big: p != null ? money(p) : "From cents", small: "per page, black & white" };
      }
      case "office":
        return { big: "1 stop", small: "for desk basics & phone gear" };
      case "cafe": {
        const p = from("cafe");
        return { big: p != null ? `from ${money(p)}` : "Fresh", small: "hot drinks, made to order" };
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.key, models, menu]);

  // Pointer parallax for the photo stage.
  const mx = useSpring(0, { stiffness: 60, damping: 16 });
  const my = useSpring(0, { stiffness: 60, damping: 16 });
  const rotY = useTransform(mx, (v) => v * 6);
  const rotX = useTransform(my, (v) => v * -6);
  const insetX = useTransform(mx, (v) => v * -26);
  const insetY = useTransform(my, (v) => v * -26);
  const cardX = useTransform(mx, (v) => v * 18);
  const cardY = useTransform(my, (v) => v * 18);

  return (
    <section
      className="relative isolate overflow-hidden bg-brand-navy text-white"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      {/* Backdrop: deep navy, a soft aurora in the active service's colour, a fine grid. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#1b47a0_0%,transparent_55%),radial-gradient(ellipse_at_bottom_right,#13265a_0%,transparent_60%)]" />
        <AnimatePresence>
          <motion.div
            key={s.key}
            className={`absolute right-[-10%] top-[-20%] h-[42rem] w-[42rem] rounded-full blur-[140px] ${s.glow}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          />
        </AnimatePresence>
        <div className="grid-bg absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      <div className="container-x grid items-center gap-12 pb-10 pt-12 sm:pt-16 lg:grid-cols-[1.02fr,1fr] lg:gap-16 lg:pb-16 lg:pt-20">
        {/* ---------------- Copy ---------------- */}
        <div className="min-w-0">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex flex-wrap items-center gap-3">
            <span className="eyebrow-dark"><MapPin className="h-3.5 w-3.5" /> Downtown Bakersfield</span>
            <span className="hidden items-center gap-1.5 text-xs font-semibold text-white/60 sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-brand-yellow" /> Repair it · Print it · Grab a coffee
            </span>
          </motion.div>

          <h1 className="h-display mt-6 text-[2.5rem] leading-[1.04] sm:text-6xl lg:text-[4.1rem]">
            <motion.span className="block" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05 }}>
              Your one stop for
            </motion.span>
            <span className="relative block h-[1.15em] overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={s.word}
                  className={`absolute left-0 top-0 whitespace-nowrap bg-gradient-to-r bg-clip-text pb-1 text-transparent ${s.accent}`}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  {s.word}.
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>

          {/* Service tabs with a progress bar on the active one. */}
          <div role="tablist" aria-label="Our services" className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SLIDES.map((x, n) => {
              const on = n === i;
              return (
                <button
                  key={x.key}
                  role="tab"
                  aria-selected={on}
                  aria-controls="hero-panel"
                  onClick={() => setI(n)}
                  className={`group relative overflow-hidden rounded-xl border px-3 py-3 text-left transition ${on ? "border-white/25 bg-white/[0.12]" : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.07]"}`}
                >
                  <x.icon className={`h-5 w-5 transition ${on ? "text-brand-yellow" : "text-white/50 group-hover:text-white/80"}`} />
                  <span className={`mt-2 block text-[13px] font-bold leading-tight ${on ? "text-white" : "text-white/65"}`}>{x.tab}</span>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/5">
                    {on && (
                      <motion.span
                        key={`${x.key}-${paused}`}
                        className={`block h-full bg-gradient-to-r ${x.accent}`}
                        initial={{ width: reduce ? "100%" : "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: paused || reduce ? 0 : DURATION / 1000, ease: "linear" }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div id="hero-panel" role="tabpanel" className="relative mt-6 min-h-[10.5rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={s.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
                <p className="max-w-xl text-[17px] leading-relaxed text-white/75">{s.body}</p>
                {s.key === "repair" ? (
                  <div className="relative z-20 mt-5"><HeroSearch /></div>
                ) : (
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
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

        {/* ---------------- Photo stage ---------------- */}
        <div
          className="relative mx-auto w-full max-w-[36rem] [perspective:1200px]"
          onPointerMove={(e) => {
            if (reduce || e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            mx.set((e.clientX - r.left) / r.width - 0.5);
            my.set((e.clientY - r.top) / r.height - 0.5);
          }}
          onPointerLeave={() => {
            mx.set(0);
            my.set(0);
          }}
        >
          <motion.div style={{ rotateY: rotY, rotateX: rotX }} className="relative aspect-[4/3.6] w-full [transform-style:preserve-3d]">
            {/* Frame */}
            <div className="absolute inset-0 overflow-hidden rounded-[30px] border border-white/15 bg-brand-ink shadow-[0_40px_120px_-30px_rgba(0,0,0,.7)]">
              <AnimatePresence initial={false}>
                <motion.img
                  key={s.photo}
                  src={s.photo}
                  alt={s.photoAlt}
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0, scale: 1.12 }}
                  animate={{ opacity: 1, scale: 1.02 }}
                  exit={{ opacity: 0 }}
                  transition={{ opacity: { duration: 0.8 }, scale: { duration: DURATION / 1000 + 1, ease: "linear" } }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/80 via-transparent to-transparent" />
              {/* Caption bar */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={s.key}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-xs font-bold uppercase tracking-wider backdrop-blur-md"
                  >
                    <s.icon className="h-3.5 w-3.5 text-brand-yellow" /> {s.tab}
                  </motion.span>
                </AnimatePresence>
                <span className="flex gap-1.5">
                  {SLIDES.map((x, n) => (
                    <button
                      key={x.key}
                      type="button"
                      aria-label={`Show ${x.tab}`}
                      onClick={() => setI(n)}
                      className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"}`}
                    />
                  ))}
                </span>
              </div>
            </div>

            {/* Inset photo, floating nearer the viewer. */}
            <motion.div
              style={{ x: insetX, y: insetY, translateZ: 60 }}
              className="absolute -bottom-8 -left-6 hidden w-[38%] sm:block"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={s.inset}
                  src={s.inset}
                  alt={s.insetAlt}
                  className="aspect-[4/3] w-full rounded-2xl border-4 border-white object-cover shadow-2xl shadow-black/50"
                  initial={{ opacity: 0, y: 16, rotate: -4 }}
                  animate={{ opacity: 1, y: 0, rotate: -4 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, delay: 0.15 }}
                />
              </AnimatePresence>
            </motion.div>

            {/* Live fact card from the shop's own system. */}
            <motion.div
              style={{ x: cardX, y: cardY, translateZ: 80 }}
              className="absolute right-3 top-4 w-[12.5rem] sm:top-6 sm:w-[13.5rem] rounded-2xl border border-white/20 bg-white/[0.92] p-4 text-brand-navy shadow-2xl shadow-black/40 backdrop-blur-xl sm:-right-8"
            >
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Live from our counter
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`${s.key}-${fact.big}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  <p className="h-display mt-2 text-3xl">{fact.big}</p>
                  <p className="text-sm text-slate-500">{fact.small}</p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="relative border-t border-white/10 bg-black/20 backdrop-blur">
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
