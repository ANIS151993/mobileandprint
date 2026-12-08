"use client";

import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { DAYS, NAV, SITE } from "@/lib/site";
import { useStores } from "@/lib/useStore";

export function SiteFooter() {
  const { main } = useStores();
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-brand-navy text-white">
      <div aria-hidden className="grid-bg absolute inset-0 opacity-60" />
      <div aria-hidden className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-brand-blue/40 blur-3xl" />
      <div className="container-x relative grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white p-1.5">
              <img src="/images/mp-mark.png" alt="" className="h-auto w-full" width={54} height={44} />
            </span>
            <span className="h-display text-2xl">Mobile &amp; Print</span>
          </div>
          <p className="text-sm leading-relaxed text-white/70">
            Everyday tech, printing and office needs — with fresh coffee — under one roof in downtown Bakersfield.
          </p>
          <p className="text-xs text-white/50">Mobile &amp; Print is operated by {SITE.operator}</p>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-yellow">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-white/75 transition hover:text-white">{n.label}</Link>
              </li>
            ))}
            <li><Link href="/book/" className="text-white/75 transition hover:text-white">Book a repair</Link></li>
            <li><Link href="/devices/" className="text-white/75 transition hover:text-white">Devices we repair</Link></li>
            <li><Link href="/parts/" className="text-white/75 transition hover:text-white">Parts in stock</Link></li>
            <li><Link href="/status/" className="text-white/75 transition hover:text-white">Order &amp; booking status</Link></li>
            <li><Link href="/contact/" className="text-white/75 transition hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-brand-yellow">Visit</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
              <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {main.address_line1}<br />{main.city}, {main.state} {main.zip}
              </a>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
              <a href={SITE.phoneHref} className="hover:text-white">{main.phone ?? SITE.phone}</a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-brand-yellow">
            <Clock className="h-4 w-4" /> Hours
          </h2>
          <dl className="mt-4 grid grid-cols-[auto,1fr] gap-x-6 gap-y-1.5 text-sm">
            {DAYS.map((d) => (
              <div key={d} className="contents">
                <dt className="text-white/60">{d}</dt>
                <dd className={main.hours[d] === "Closed" ? "text-white/40" : "text-white/85"}>{main.hours[d]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/55 sm:flex-row">
          <p>© {year} Mobile &amp; Print · {SITE.operator} All rights reserved. · <Link href="/credits/" className="hover:text-white">Photo credits</Link></p>
          <p>
            Website © {year}{" "}
            <a href={SITE.developer.url} target="_blank" rel="noopener" className="font-semibold text-white/80 underline-offset-4 hover:text-brand-yellow hover:underline">
              {SITE.developer.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
