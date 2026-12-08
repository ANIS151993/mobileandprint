"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpDown, Gamepad2, Laptop, Package, Paperclip, Phone, Search, Smartphone, Store, Truck } from "lucide-react";
import { loadShop, loadShopSettings, money, type Product, type ShopSettings } from "@/lib/api";
import { SITE } from "@/lib/site";
import { AddButton, ConditionBadge, ProductImage, StockBadge } from "./ProductBits";

type Sort = "featured" | "low" | "high" | "name";

const TEASERS = [
  { icon: Smartphone, title: "Phones", body: "New and refurbished smartphones." },
  { icon: Laptop, title: "Laptops", body: "Laptops for work, school and home." },
  { icon: Gamepad2, title: "Gaming consoles", body: "Consoles and controllers." },
  { icon: Package, title: "Accessories", body: "Cases, chargers, cables and audio." },
  { icon: Paperclip, title: "Office supplies", body: "Paper, pens and desk basics." },
];

/** The online shop: what Mobile & Print sells, live from the shop's system. */
export function ShopClient() {
  const [items, setItems] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  useEffect(() => {
    loadShop().then(setItems).catch(() => setFailed(true));
    loadShopSettings().then(setSettings).catch(() => {});
    const c = new URLSearchParams(window.location.search).get("c");
    if (c) setCat(c);
  }, []);

  const cats = useMemo(() => {
    const m = new Map<string, { slug: string; name: string; sort: number; n: number }>();
    for (const p of items ?? []) {
      const e = m.get(p.category_slug) ?? { slug: p.category_slug, name: p.category_name, sort: p.category_sort, n: 0 };
      e.n += 1;
      m.set(p.category_slug, e);
    }
    return [...m.values()].sort((a, b) => a.sort - b.sort);
  }, [items]);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    let list = (items ?? []).filter((p) => (cat === "all" || p.category_slug === cat) && (!n || `${p.name} ${p.brand ?? ""} ${p.category_name}`.toLowerCase().includes(n)));
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [items, cat, q, sort]);

  const closed = settings && !settings.is_accepting_orders;

  return (
    <div>
      {/* How it gets to you */}
      <div className="grid gap-3 sm:grid-cols-2">
        {(!settings || settings.delivery_enabled) && (
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-blue/10 text-brand-blue"><Truck className="h-5 w-5" /></span>
            <div className="text-sm">
              <p className="font-bold text-brand-navy">
                Delivery{settings ? ` · ${money(settings.shipping_fee)}` : ""}
                {settings?.free_shipping_over != null && <span className="font-semibold text-emerald-600"> · free over {money(settings.free_shipping_over)}</span>}
              </p>
              <p className="text-slate-500">{settings?.delivery_note ?? "Delivered across California."}</p>
            </div>
          </div>
        )}
        {(!settings || settings.pickup_enabled) && (
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-orange/10 text-brand-orange"><Store className="h-5 w-5" /></span>
            <div className="text-sm">
              <p className="font-bold text-brand-navy">Pickup in store · free</p>
              <p className="text-slate-500">{settings?.pickup_note ?? "Collect from the store when it's ready."}</p>
            </div>
          </div>
        )}
      </div>
      {closed && (
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          The online shop isn&rsquo;t taking orders right now — everything here is still available in store. Call <a href={SITE.phoneHref} className="font-semibold underline">{SITE.phone}</a>.
        </p>
      )}

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="tablist" aria-label="Category">
          {[{ slug: "all", name: "All", n: items?.length ?? 0 }, ...cats].map((c) => (
            <button
              key={c.slug}
              role="tab"
              aria-selected={cat === c.slug}
              onClick={() => setCat(c.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${cat === c.slug ? "bg-brand-navy text-white shadow" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300"}`}
            >
              {c.name} <span className={cat === c.slug ? "text-white/60" : "text-slate-400"}>{c.n}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="relative min-w-0 flex-1 lg:w-72">
            <span className="sr-only">Search the shop</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="field !mt-0 !py-2.5 pl-10" />
          </label>
          <label className="relative">
            <span className="sr-only">Sort</span>
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !mt-0 !w-auto !py-2.5 pl-9 pr-8">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>

      {/* Products */}
      <div className="mt-6">
        {failed && (
          <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
            We couldn&rsquo;t load the shop. Please refresh, or call <a href={SITE.phoneHref} className="font-semibold text-brand-blue">{SITE.phone}</a>.
          </p>
        )}
        {!items && !failed && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-slate-100" />)}
          </div>
        )}
        {items && items.length === 0 && (
          <div className="rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-card sm:p-12">
            <h2 className="h-display text-2xl text-brand-navy sm:text-3xl">New products are on their way</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              We&rsquo;re putting our range online. Everything below is already available in the shop — call or drop in to ask what&rsquo;s in stock today.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {TEASERS.map((t) => (
                <div key={t.title} className="rounded-2xl bg-slate-50 p-4 text-left">
                  <t.icon className="h-6 w-6 text-brand-orange" />
                  <p className="mt-2 font-bold text-brand-navy">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.body}</p>
                </div>
              ))}
            </div>
            <a href={SITE.phoneHref} className="btn-primary mt-8"><Phone className="h-4 w-4" /> Call {SITE.phone}</a>
          </div>
        )}
        {items && items.length > 0 && shown.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">Nothing matches &ldquo;{q}&rdquo;.</p>
        )}
        <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence initial={false}>
            {shown.map((p) => (
              <motion.div key={p.item_id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                <Link
                  href={`/shop/item/?sku=${encodeURIComponent(p.sku)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:border-brand-blue/40"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <ProductImage p={p} className="h-full w-full transition duration-500 group-hover:scale-105" />
                    <span className="absolute left-3 top-3 flex flex-wrap gap-1"><ConditionBadge p={p} /></span>
                  </div>
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{p.category_name}</p>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-brand-navy sm:text-[15px]">{p.name}</h3>
                    <div className="mt-auto pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="h-display text-lg text-brand-navy sm:text-xl">{money(p.price)}</span>
                        <StockBadge p={p} />
                      </div>
                      {!closed && <AddButton p={p} className="mt-3 w-full !py-2.5 text-xs sm:text-sm" />}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
