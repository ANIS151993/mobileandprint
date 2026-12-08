"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, Minus, Plus, ShieldCheck, Store, Truck } from "lucide-react";
import { loadShop, loadShopSettings, money, type Product, type ShopSettings } from "@/lib/api";
import { SITE } from "@/lib/site";
import { AddButton, ConditionBadge, ProductImage, StockBadge } from "./ProductBits";

export function ItemClient() {
  const sku = useSearchParams().get("sku") ?? "";
  const [p, setP] = useState<Product | null | undefined>(undefined);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    loadShop().then((all) => setP(all.find((x) => x.sku === sku) ?? null)).catch(() => setP(null));
    loadShopSettings().then(setSettings).catch(() => {});
  }, [sku]);

  useEffect(() => {
    if (p) document.title = `${p.name} | Mobile & Print`;
  }, [p]);

  if (p === undefined) return <div className="h-[32rem] animate-pulse rounded-[28px] bg-slate-100" />;
  if (p === null) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center shadow-card">
        <h1 className="h-display text-2xl text-brand-navy">That product isn&rsquo;t in the shop any more</h1>
        <p className="mt-2 text-slate-600">It may have sold out. Have a look at what&rsquo;s available now, or call us.</p>
        <Link href="/shop/" className="btn-primary mt-6">Back to the shop</Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/shop/" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-blue">
        <ChevronLeft className="h-4 w-4" /> Shop
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 shadow-card">
          <ProductImage p={p} className="aspect-square w-full" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-blue">{p.category_name}</p>
          <h1 className="h-display mt-2 text-3xl text-brand-navy sm:text-4xl">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2"><ConditionBadge p={p} /><StockBadge p={p} /></div>
          <p className="h-display mt-5 text-4xl text-brand-navy">{money(p.price)}</p>
          {p.description && <p className="mt-5 whitespace-pre-line leading-relaxed text-slate-600">{p.description}</p>}

          {settings?.is_accepting_orders !== false ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-slate-300">
                <button type="button" aria-label="One fewer" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center text-slate-600"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-bold tabular-nums">{qty}</span>
                <button type="button" aria-label="One more" onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-11 w-11 place-items-center text-slate-600"><Plus className="h-4 w-4" /></button>
              </div>
              <AddButton p={p} qty={qty} className="!px-7 !py-3.5" />
              <Link href="/cart/" className="text-sm font-semibold text-brand-blue hover:underline">View basket</Link>
            </div>
          ) : (
            <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">Online orders are paused — this is available in store. Call {SITE.phone}.</p>
          )}

          <ul className="mt-8 space-y-3 text-sm text-slate-600">
            {settings?.delivery_enabled !== false && (
              <li className="flex gap-3"><Truck className="h-5 w-5 shrink-0 text-brand-blue" /> Delivery{settings ? ` ${money(settings.shipping_fee)}` : ""}{settings?.free_shipping_over != null ? `, free over ${money(settings.free_shipping_over)}` : ""}. {settings?.delivery_note}</li>
            )}
            {settings?.pickup_enabled !== false && (
              <li className="flex gap-3"><Store className="h-5 w-5 shrink-0 text-brand-orange" /> Free pickup at {SITE.address.line1}. {settings?.pickup_note}</li>
            )}
            <li className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" /> Pay when it arrives or when you collect — cash or card.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
