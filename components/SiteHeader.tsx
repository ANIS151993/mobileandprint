"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, MapPin, Menu, Navigation, Phone, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { NAV, SITE } from "@/lib/site";
import { OpenBadge } from "./OpenBadge";

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count } = useCart();
  const bar = useRef<HTMLDivElement>(null);
  // The open phone menu fills exactly the visible screen below the header,
  // whatever the header's height, the browser toolbars or the text size.
  const [menuH, setMenuH] = useState(0);
  useEffect(() => {
    if (!open) return;
    const fit = () => setMenuH(Math.max(240, window.innerHeight - (bar.current?.getBoundingClientRect().bottom ?? 64)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [open]);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    document.body.toggleAttribute("data-menu-open", open);
  }, [open]);

  const active = (href: string) => path === href || path === href.replace(/\/$/, "");

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/85 shadow-[0_1px_0_rgba(15,30,69,.08)] backdrop-blur-xl" : "bg-white"}`}>
      {/* Top strip: today's hours and the phone, always at hand. */}
      <div className="hidden bg-brand-navy text-white sm:block">
        <div className="container-x flex min-h-[2.25rem] items-center justify-between gap-4 py-1 text-xs">
          <span className="flex min-w-0 items-center gap-1 truncate text-white/70">
            <a href={SITE.mapsUrl} target="_blank" rel="noopener" title="Open in Google Maps"
              className="inline-flex min-w-0 items-center gap-1.5 truncate font-semibold text-white underline decoration-brand-yellow/60 underline-offset-4 hover:text-brand-yellow hover:decoration-brand-yellow">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-yellow" />
              <span className="truncate">{SITE.address.line1}, {SITE.address.city}</span>
            </a>
            <span className="hidden whitespace-nowrap lg:inline"> · Operated by {SITE.operator}</span>
          </span>
          <span className="flex shrink-0 items-center gap-4">
            <OpenBadge dark compact />
            <a href={SITE.phoneHref} className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-brand-yellow hover:text-white">
              <Phone className="h-3.5 w-3.5" /> {SITE.phone}
            </a>
          </span>
        </div>
      </div>

      <div ref={bar} className="container-x flex min-h-[4rem] items-center justify-between gap-3 lg:min-h-[4.5rem]">
        <Link href="/" className="flex min-w-0 shrink items-center gap-2 sm:gap-2.5" aria-label="Mobile & Print — home">
          <img src="/images/mp-mark.png" alt="" className="h-9 w-auto shrink-0 sm:h-10 lg:h-11" width={54} height={44} />
          <img src="/images/mp-wordmark.png" alt="Mobile & Print" className="hidden h-5 w-auto sm:block xl:h-5 2xl:h-6" width={214} height={24} />
          <span className="whitespace-nowrap text-[15px] font-extrabold leading-none tracking-tight text-brand-blue sm:hidden" aria-hidden="true">Mobile &amp; Print</span>
        </Link>

        <nav className="hidden min-w-0 items-center xl:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`relative whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold 2xl:px-3 transition ${active(n.href) ? "text-brand-blue" : "text-slate-600 hover:text-brand-navy"}`}
            >
              {active(n.href) && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-brand-blue/10" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
              )}
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link href="/cart/" aria-label={count ? `Basket, ${count} item${count === 1 ? "" : "s"}` : "Basket"} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-brand-navy hover:border-brand-blue hover:text-brand-blue sm:h-11 sm:w-11">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-brand-orange px-1 text-[11px] font-bold text-white">{count}</span>
            )}
          </Link>
          <Link href="/book/" className="btn-primary hidden whitespace-nowrap !px-5 !py-2.5 sm:inline-flex">
            <CalendarCheck className="h-4 w-4" /> Book a repair
          </Link>
          <a href={SITE.directionsUrl} target="_blank" rel="noopener" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-yellow text-brand-navy sm:hidden" aria-label="Directions to the store">
            <Navigation className="h-5 w-5" />
          </a>
          <a href={SITE.phoneHref} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-blue text-white sm:hidden" aria-label={`Call ${SITE.phone}`}>
            <Phone className="h-5 w-5" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-brand-navy sm:h-11 sm:w-11 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: menuH || "70vh" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-y-auto border-t border-slate-100 bg-white xl:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {NAV.map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link
                    href={n.href}
                    className={`block rounded-2xl px-4 py-3.5 text-lg font-bold ${active(n.href) ? "bg-brand-blue/10 text-brand-blue" : "text-brand-navy hover:bg-slate-50"}`}
                  >
                    {n.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-4 grid gap-3">
                <Link href="/book/" className="btn-primary w-full !py-4 text-base">
                  <CalendarCheck className="h-5 w-5" /> Book a repair
                </Link>
                <a href={SITE.phoneHref} className="btn-outline w-full !py-4 text-base">
                  <Phone className="h-5 w-5" /> Call {SITE.phone}
                </a>
                <OpenBadge className="mx-auto mt-2" />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
