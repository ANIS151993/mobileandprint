"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, BatteryCharging, Camera, ChevronLeft, Cpu, Ear, Magnet, Plug, Search, Smartphone, Speaker, Wrench,
  ScanFace, Layers, type LucideIcon,
} from "lucide-react";
import { loadDevices, loadRepairTypes, type Device, type RepairType } from "@/lib/api";

const BRANDS = ["Apple", "Samsung", "Google", "Motorola"] as const;

const ICONS: Record<string, LucideIcon> = {
  "display-aftermarket": Smartphone,
  "display-am-oled": Smartphone,
  "display-good-quality": Smartphone,
  digitizer: Layers,
  battery: BatteryCharging,
  "back-glass": Layers,
  "back-camera": Camera,
  "front-camera": ScanFace,
  "charging-port": Plug,
  speaker: Speaker,
  earpiece: Ear,
  "proximity-sensor": Cpu,
  magsafe: Magnet,
};

/** Not a repair a walk-in customer chooses. */
const HIDDEN = new Set(["labour"]);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export function bookHref(device?: string, repair?: string) {
  const q = new URLSearchParams();
  if (device) q.set("device", device);
  if (repair) q.set("repair", repair);
  const s = q.toString();
  return `/book/${s ? `?${s}` : ""}`;
}

/**
 * Pick the phone, pick what's wrong, book it. Three taps from the home page.
 * The model list is the shop's live device list.
 */
export function RepairFinder({ compact = false }: { compact?: boolean }) {
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [types, setTypes] = useState<RepairType[]>([]);
  const [failed, setFailed] = useState(false);
  const [brand, setBrand] = useState<string>("Apple");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Device | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([loadDevices(), loadRepairTypes()])
      .then(([d, t]) => {
        if (!live) return;
        setDevices(d);
        setTypes(t.filter((x) => !HIDDEN.has(x.key)));
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  const list = useMemo(() => {
    if (!devices) return [];
    const nq = norm(q);
    const pool = nq
      ? devices.filter((d) => norm(`${d.brand} ${d.model}`).includes(nq) || norm(d.model).includes(nq))
      : devices.filter((d) => (brand === "Other" ? !BRANDS.includes(d.brand as (typeof BRANDS)[number]) : d.brand === brand));
    return pool.slice(0, compact ? 12 : 48);
  }, [devices, q, brand, compact]);

  const total = devices?.length ?? 0;

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-card">
      <AnimatePresence mode="wait" initial={false}>
        {!picked ? (
          <motion.div key="pick" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold uppercase tracking-widest text-brand-blue">Step 1 · Your phone</p>
              {total > 0 && <p className="text-xs text-slate-400">{total.toLocaleString("en-US")} models we repair</p>}
            </div>
            <label className="relative mt-4 block">
              <span className="sr-only">Search your phone model</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search your model — e.g. iPhone 13, Galaxy S22"
                className="field !mt-0 !rounded-2xl !py-3.5 pl-12"
              />
            </label>
            {!q && (
              <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Brand">
                {[...BRANDS, ...(devices?.some((d) => !BRANDS.includes(d.brand as (typeof BRANDS)[number])) ? ["Other"] : [])].map((b) => (
                  <button
                    key={b}
                    role="tab"
                    aria-selected={brand === b}
                    onClick={() => setBrand(b)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${brand === b ? "bg-brand-navy text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            )}

            <div className={`mt-5 grid gap-2 ${compact ? "max-h-72" : "max-h-[28rem]"} grid-cols-1 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3`}>
              {failed && <p className="col-span-full py-6 text-center text-sm text-slate-500">We couldn&rsquo;t load the model list. Call us or <Link href="/book/" className="font-semibold text-brand-blue underline">book directly</Link>.</p>}
              {!devices && !failed && Array.from({ length: 9 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />)}
              {devices && list.length === 0 && (
                <p className="col-span-full py-6 text-center text-sm text-slate-500">
                  Not listed? We likely still fix it.{" "}
                  <Link href={bookHref(q)} className="font-semibold text-brand-blue underline">Book with &ldquo;{q}&rdquo;</Link>
                </p>
              )}
              {list.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setPicked(d)}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:border-brand-blue hover:bg-brand-blue/5 hover:text-brand-blue"
                >
                  <span className="truncate">{d.model}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key="repair" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.25 }} className="p-5 sm:p-7">
            <button onClick={() => setPicked(null)} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-blue">
              <ChevronLeft className="h-4 w-4" /> Change phone
            </button>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-brand-blue">Step 2 · What needs fixing?</p>
                <h3 className="h-display mt-1 text-2xl text-brand-navy">{picked.brand === "Apple" || picked.model.startsWith(picked.brand) ? picked.model : `${picked.brand} ${picked.model}`}</h3>
              </div>
            </div>
            <div className={`mt-5 grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {types.map((t, i) => {
                const Icon = ICONS[t.key] ?? Wrench;
                return (
                  <motion.div key={t.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.025 }}>
                    <Link
                      href={bookHref(`${picked.brand} ${picked.model}`.replace(/^Apple /, ""), t.name)}
                      className="group flex h-full gap-3 rounded-2xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-brand-orange hover:shadow-card"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-orange/10 text-brand-orange transition group-hover:bg-brand-orange group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold text-brand-navy">{t.name.replace(" — ", " · ")}</span>
                        {!compact && t.description && <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-slate-500">{t.description}</span>}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
            <p className="mt-5 text-xs text-slate-500">
              The price depends on your model and the part quality you choose — we confirm it with you before any work starts.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
