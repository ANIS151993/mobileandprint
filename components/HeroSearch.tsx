"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, Smartphone } from "lucide-react";
import { loadDevices, type Device } from "@/lib/api";
import { bookHref } from "./RepairFinder";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const label = (d: Device) => (d.brand === "Apple" || d.model.startsWith(d.brand) ? d.model : `${d.brand} ${d.model}`);

const QUICK = [
  { t: "iPhone screen", q: "iPhone" },
  { t: "Galaxy battery", q: "Galaxy S" },
  { t: "Pixel", q: "Pixel" },
];

/** "Which phone?" with live suggestions from the shop's model list → booking. */
export function HeroSearch() {
  const router = useRouter();
  const [devices, setDevices] = useState<Device[]>([]);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadDevices().then(setDevices).catch(() => {});
  }, []);
  useEffect(() => {
    const off = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setFocus(false);
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, []);

  const hits = useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    return devices.filter((d) => norm(`${d.brand} ${d.model}`).includes(n) || norm(d.model).includes(n)).slice(0, 6);
  }, [q, devices]);

  const go = (d?: Device) => router.push(bookHref(d ? label(d) : q.trim() || undefined));

  return (
    <div ref={box} className="relative w-full max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(hits[active]);
        }}
        className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white p-2 shadow-2xl shadow-black/30"
      >
        <Smartphone className="ml-2 h-5 w-5 shrink-0 text-brand-blue" />
        <label className="sr-only" htmlFor="hero-q">Which phone do you need fixed?</label>
        <input
          id="hero-q"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setFocus(true);
          }}
          onFocus={() => setFocus(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === "Escape") setFocus(false);
          }}
          autoComplete="off"
          placeholder="Your phone, e.g. iPhone 14"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
          role="combobox"
          aria-expanded={focus && hits.length > 0}
          aria-controls="hero-q-list"
        />
        <button type="submit" className="btn-primary shrink-0 !rounded-xl !px-4 !py-2.5 sm:!px-5">
          <Search className="h-4 w-4 sm:hidden" />
          <span className="hidden sm:inline">Get a quote</span>
        </button>
      </form>

      <AnimatePresence>
        {focus && hits.length > 0 && (
          <motion.ul
            id="hero-q-list"
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1 text-slate-800 shadow-2xl"
          >
            {hits.map((d, i) => (
              <li key={d.id} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(d)}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm ${i === active ? "bg-brand-blue/5 text-brand-blue" : ""}`}
                >
                  <span className="font-semibold">{label(d)}</span>
                  <span className="flex items-center gap-1 text-xs text-slate-400">Book repair <ArrowRight className="h-3.5 w-3.5" /></span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/60">
        <span>Popular:</span>
        {QUICK.map((x) => (
          <button
            key={x.t}
            type="button"
            onClick={() => { setQ(x.q); setFocus(true); document.getElementById("hero-q")?.focus(); }}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-semibold text-white/80 transition hover:border-brand-yellow hover:text-white"
          >
            {x.t}
          </button>
        ))}
        <Link href="/repairs/" className="font-semibold text-brand-yellow hover:underline">All models →</Link>
      </div>
    </div>
  );
}
