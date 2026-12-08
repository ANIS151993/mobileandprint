"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";

interface D { slug: string; brand: string; series: string | null; model: string }

const BRANDS = ["Apple", "Samsung", "Google", "Motorola"];

/** Every model, by brand and series, with a search box. */
export function DeviceIndex({ devices }: { devices: D[] }) {
  const brands = useMemo(() => {
    const all = [...new Set(devices.map((d) => d.brand))];
    return [...BRANDS.filter((b) => all.includes(b)), ...all.filter((b) => !BRANDS.includes(b)).sort()];
  }, [devices]);
  const [brand, setBrand] = useState(brands[0] ?? "Apple");
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const n = q.trim().toLowerCase().replace(/\s+/g, " ");
    const pool = n ? devices.filter((d) => `${d.brand} ${d.model}`.toLowerCase().includes(n)) : devices.filter((d) => d.brand === brand);
    const m = new Map<string, D[]>();
    for (const d of pool) {
      const k = n ? d.brand : d.series ?? "Other";
      m.set(k, [...(m.get(k) ?? []), d]);
    }
    return [...m.entries()];
  }, [devices, brand, q]);

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {brands.map((b) => (
            <button key={b} type="button" onClick={() => { setBrand(b); setQ(""); }} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${brand === b && !q ? "bg-brand-navy text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
              {b}
            </button>
          ))}
        </div>
        <label className="relative md:w-80">
          <span className="sr-only">Search models</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search — e.g. Galaxy S23" className="field !mt-0 !py-2.5 pl-10" />
        </label>
      </div>
      <div className="mt-8 space-y-8">
        {groups.length === 0 && <p className="text-sm text-slate-500">No model matches &ldquo;{q}&rdquo; — we may still fix it. Call us or book with your model name.</p>}
        {groups.map(([title, list]) => (
          <section key={title}>
            <h2 className="text-sm font-bold uppercase tracking-widest text-brand-blue">{title}</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((d) => (
                <li key={d.slug}>
                  <Link href={`/devices/${d.slug}/`} className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-blue hover:text-brand-blue">
                    <span className="truncate">{d.model}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-blue" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
