"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarCheck, Clock, MapPin, Navigation, Phone } from "lucide-react";
import { DAYS, SITE, type DayKey } from "@/lib/site";
import { openStatus, shopNow, type OpenStatus } from "@/lib/hours";
import { useStores } from "@/lib/useStore";
import type { Store } from "@/lib/api";
import { Reveal } from "./Motion";

const addr = (s: Store) => [s.address_line1, s.city, s.state, s.zip].filter(Boolean).join(", ");
const tel = (p: string | null) => (p ? `tel:+1${p.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")}` : SITE.phoneHref);

/** Every Mobile & Print store, with live open/closed status, hours and a map. */
export function LocationsClient() {
  const { stores, main, loaded } = useStores();
  const list = loaded && stores.length ? stores : [main];
  const [now, setNow] = useState<{ day: DayKey; status: Record<string, OpenStatus> } | null>(null);

  useEffect(() => {
    const tick = () =>
      setNow({ day: shopNow(SITE.timeZone).day, status: Object.fromEntries(list.map((s) => [s.id || s.name, openStatus(s.hours, SITE.timeZone)])) });
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, stores.length]);

  return (
    <div className="space-y-8">
      <p className="text-sm text-slate-500">{list.length === 1 ? "1 store" : `${list.length} stores`} · hours shown are live from each store</p>
      {list.map((s, i) => {
        const st = now?.status[s.id || s.name];
        return (
          <Reveal key={s.id || s.name} delay={i * 0.05}>
            <article className="grid overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-card lg:grid-cols-[1fr,1.1fr]">
              <div className="p-6 sm:p-8">
                {st && (
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${st.open ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    <span className={`h-2 w-2 rounded-full ${st.open ? "bg-emerald-500" : "bg-slate-400"}`} /> {st.label}
                  </span>
                )}
                <h2 className="h-display mt-3 text-3xl text-brand-navy">{s.name}</h2>
                <p className="mt-2 flex items-start gap-2 text-slate-600"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" /> {addr(s)}</p>
                <a href={tel(s.phone)} className="mt-2 flex items-center gap-2 font-semibold text-brand-blue"><Phone className="h-5 w-5" /> {s.phone ?? SITE.phone}</a>
                <dl className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-100 text-sm">
                  {DAYS.map((d) => (
                    <div key={d} className={`flex justify-between px-4 py-2 ${now?.day === d ? "bg-brand-blue/5 font-bold text-brand-blue" : "text-slate-600"}`}>
                      <dt className="flex items-center gap-2">{now?.day === d && <Clock className="h-3.5 w-3.5" />}{d}</dt>
                      <dd className={s.hours[d] === "Closed" ? "text-slate-400" : ""}>{s.hours[d]}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr(s))}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    <Navigation className="h-4 w-4" /> Directions
                  </a>
                  <Link href="/book/" className="btn-outline"><CalendarCheck className="h-4 w-4" /> Book a repair</Link>
                </div>
              </div>
              <iframe
                title={`Map of ${s.name}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(addr(s))}&z=16&output=embed`}
                loading="lazy"
                className="h-72 w-full border-0 lg:h-full"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
