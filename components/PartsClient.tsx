"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, Cpu, PackageCheck, Phone, Search } from "lucide-react";
import { loadParts, type StockedPart } from "@/lib/api";
import { SITE } from "@/lib/site";

const GRADE: Record<string, string> = {
  oem: "Original (OEM)",
  original: "Original",
  premium: "Premium",
  aftermarket: "Aftermarket",
  refurbished: "Refurbished",
};

/** Repair parts on the shop's own shelves today — no prices: the repair is quoted per model. */
export function PartsClient() {
  const [parts, setParts] = useState<StockedPart[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    loadParts().then(setParts).catch(() => setFailed(true));
  }, []);

  const groups = useMemo(() => {
    const n = q.trim().toLowerCase();
    const hit = (parts ?? []).filter(
      (p) => !n || `${p.name} ${p.brand ?? ""} ${p.category_name ?? ""} ${(p.device_compatibility ?? []).join(" ")}`.toLowerCase().includes(n),
    );
    const m = new Map<string, StockedPart[]>();
    for (const p of hit) {
      const k = p.category_name ?? "Other parts";
      m.set(k, [...(m.get(k) ?? []), p]);
    }
    return [...m.entries()];
  }, [parts, q]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
        <label className="relative flex-1">
          <span className="sr-only">Search parts</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by phone model or part, e.g. Galaxy A52 battery" className="field !mt-0 pl-12" />
        </label>
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700"><PackageCheck className="h-5 w-5" /> On our shelf today</p>
      </div>

      <div className="mt-8">
        {failed && <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">We couldn&rsquo;t load the parts list. Please refresh, or call <a href={SITE.phoneHref} className="font-semibold text-brand-blue">{SITE.phone}</a>.</p>}
        {!parts && !failed && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-3xl bg-slate-100" />)}</div>}
        {parts && groups.length === 0 && (
          <div className="rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-card sm:p-12">
            <Cpu className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="h-display mt-4 text-2xl text-brand-navy">{q ? "Not on the shelf right now" : "Parts list coming soon"}</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              We order most parts in quickly — often the same or next day. Tell us your phone and we&rsquo;ll get the right part for you.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/book/" className="btn-primary"><CalendarCheck className="h-4 w-4" /> Book a repair</Link>
              <a href={SITE.phoneHref} className="btn-outline"><Phone className="h-4 w-4" /> Call {SITE.phone}</a>
            </div>
          </div>
        )}
        <div className="space-y-10">
          {groups.map(([cat, list]) => (
            <section key={cat}>
              <h2 className="h-display text-xl text-brand-navy">{cat} <span className="text-base font-semibold text-slate-400">{list.length}</span></h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p, i) => (
                  <motion.div
                    key={p.sku}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % 6) * 0.04 }}
                    className="flex gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-card"
                  >
                    <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-50">
                      {p.images?.[0] ? <img src={p.images[0]} alt="" loading="lazy" className="h-full w-full object-contain p-1.5" /> : <Cpu className="h-8 w-8 text-slate-300" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-bold text-brand-navy">{p.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{GRADE[p.grade] ?? p.grade}{p.brand ? ` · ${p.brand}` : ""}</p>
                      {(p.device_compatibility?.length ?? 0) > 0 && <p className="mt-1 line-clamp-1 text-xs text-slate-400">Fits {p.device_compatibility!.join(", ")}</p>}
                      <Link href="/book/" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-orange hover:underline"><CalendarCheck className="h-3.5 w-3.5" /> Book this repair</Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
