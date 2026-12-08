"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { loadShop, loadShopSettings, money, type Product, type ShopSettings } from "@/lib/api";
import { useCart } from "@/lib/cart";

/** The basket. Lines no longer on sale are flagged before checkout. */
export function CartClient() {
  const { lines, ready, setQty, subtotal } = useCart();
  const [live, setLive] = useState<Map<string, Product> | null>(null);
  const [settings, setSettings] = useState<ShopSettings | null>(null);

  useEffect(() => {
    loadShop().then((all) => setLive(new Map(all.map((p) => [p.item_id, p])))).catch(() => {});
    loadShopSettings().then(setSettings).catch(() => {});
  }, []);

  if (!ready) return <div className="h-64 animate-pulse rounded-[28px] bg-slate-100" />;

  if (lines.length === 0) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center shadow-card">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="h-display mt-4 text-2xl text-brand-navy">Your basket is empty</h2>
        <Link href="/shop/" className="btn-primary mt-6">Browse the shop</Link>
      </div>
    );
  }

  const gone = live ? lines.filter((l) => !live.has(l.item_id)) : [];
  const delivery = settings?.delivery_enabled
    ? settings.free_shipping_over != null && subtotal >= settings.free_shipping_over ? 0 : settings.shipping_fee
    : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr,22rem]">
      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {lines.map((l) => {
            const p = live?.get(l.item_id);
            const price = p?.price ?? l.price;
            return (
              <motion.li key={l.item_id} layout exit={{ opacity: 0, x: -20 }} className="flex gap-4 rounded-3xl border border-slate-200 bg-white p-3 shadow-card sm:p-4">
                <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-50">
                  {l.image ? <img src={l.image} alt="" className="h-full w-full object-contain p-1.5" /> : <ShoppingBag className="h-8 w-8 text-slate-300" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/shop/item/?sku=${encodeURIComponent(l.sku)}`} className="line-clamp-2 font-bold text-brand-navy hover:text-brand-blue">{l.name}</Link>
                  <p className="text-sm text-slate-500">{money(price)} each</p>
                  {live && !p && <p className="mt-1 text-xs font-semibold text-brand-red">No longer on sale — remove it to continue.</p>}
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center rounded-full border border-slate-300">
                      <button type="button" aria-label="One fewer" onClick={() => setQty(l.item_id, l.quantity - 1)} className="grid h-9 w-9 place-items-center text-slate-600"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">{l.quantity}</span>
                      <button type="button" aria-label="One more" onClick={() => setQty(l.item_id, l.quantity + 1)} className="grid h-9 w-9 place-items-center text-slate-600"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <button type="button" onClick={() => setQty(l.item_id, 0)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-brand-red">
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
                <p className="h-display shrink-0 text-lg text-brand-navy">{money(price * l.quantity)}</p>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:sticky lg:top-28">
        <h2 className="h-display text-xl text-brand-navy">Summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold tabular-nums">{money(subtotal)}</dd></div>
          {delivery != null && (
            <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd className="tabular-nums">{delivery === 0 ? "Free" : money(delivery)}</dd></div>
          )}
          {settings?.pickup_enabled && <div className="flex justify-between"><dt className="text-slate-500">Pickup in store</dt><dd>Free</dd></div>}
        </dl>
        <p className="mt-3 text-xs text-slate-400">The final total is worked out by our system when you place the order.</p>
        {gone.length > 0 ? (
          <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-brand-red">Remove the items no longer on sale to continue.</p>
        ) : settings && !settings.is_accepting_orders ? (
          <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Online orders are paused right now.</p>
        ) : (
          <Link href="/checkout/" className="btn-primary mt-5 w-full">Checkout <ArrowRight className="h-4 w-4" /></Link>
        )}
        <Link href="/shop/" className="mt-3 block text-center text-sm font-semibold text-brand-blue hover:underline">Keep shopping</Link>
      </aside>
    </div>
  );
}
