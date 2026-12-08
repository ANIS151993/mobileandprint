"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, CreditCard, Loader2, MapPin, Store, Truck, Wallet } from "lucide-react";
import { loadShopSettings, money, placeOrder, type ShopSettings } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { useStores } from "@/lib/useStore";

type Ful = "delivery" | "pickup";

/** Checkout: contact, delivery or pickup, payment on arrival — no card online. */
export function CheckoutClient() {
  const { lines, ready, subtotal, clear } = useCart();
  const { stores } = useStores();
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [ful, setFul] = useState<Ful>("pickup");
  const [pay, setPay] = useState<"cash_on_delivery" | "card_on_delivery">("card_on_delivery");
  const [storeId, setStoreId] = useState("");
  const [f, setF] = useState({ name: "", email: "", phone: "", address1: "", address2: "", city: "Bakersfield", state: "CA", zip: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ number: string; total: number; contact: string } | null>(null);

  useEffect(() => {
    loadShopSettings()
      .then((s) => {
        setSettings(s);
        if (s && !s.pickup_enabled) setFul("delivery");
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!storeId && stores[0]) setStoreId(stores[0].id);
  }, [stores, storeId]);

  const shipping = useMemo(() => {
    if (ful === "pickup" || !settings) return 0;
    return settings.free_shipping_over != null && subtotal >= settings.free_shipping_over ? 0 : settings.shipping_fee;
  }, [ful, settings, subtotal]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await placeOrder({
        customer: ful === "delivery" ? f : { name: f.name, email: f.email, phone: f.phone, notes: f.notes },
        lines: lines.map((l) => ({ item_id: l.item_id, quantity: l.quantity })),
        fulfilment: ful,
        payment: ful === "pickup" ? "pay_at_pickup" : pay,
        pickupStoreId: ful === "pickup" ? storeId : null,
      });
      clear();
      setDone({ ...r, contact: f.phone || f.email });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h2 className="h-display mt-4 text-3xl text-brand-navy">Thank you — order placed</h2>
        <p className="mt-3 text-slate-600">Your order number is</p>
        <p className="h-display mt-1 text-3xl tracking-wide text-brand-orange">{done.number}</p>
        <p className="mt-3 text-slate-600">
          Total {money(done.total)}.{" "}
          {ful === "pickup" ? "We'll call you when it's ready to collect — pay when you pick it up." : "Pay by cash or card when it arrives."}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={`/status/?order=${encodeURIComponent(done.number)}&c=${encodeURIComponent(done.contact)}`} className="btn-primary">Track this order</Link>
          <Link href="/shop/" className="btn-outline">Keep shopping</Link>
        </div>
      </motion.div>
    );
  }

  if (!ready) return <div className="h-96 animate-pulse rounded-[28px] bg-slate-100" />;
  if (lines.length === 0) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center shadow-card">
        <h2 className="h-display text-2xl text-brand-navy">Your basket is empty</h2>
        <Link href="/shop/" className="btn-primary mt-6">Browse the shop</Link>
      </div>
    );
  }

  const option = (key: Ful, icon: React.ReactNode, title: string, note: string, price: string, enabled: boolean) =>
    enabled && (
      <button
        type="button"
        onClick={() => setFul(key)}
        aria-pressed={ful === key}
        className={`flex flex-1 items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${ful === key ? "border-brand-blue bg-brand-blue/5" : "border-slate-200 hover:border-slate-300"}`}
      >
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${ful === key ? "bg-brand-blue text-white" : "bg-slate-100 text-slate-500"}`}>{icon}</span>
        <span>
          <span className="block font-bold text-brand-navy">{title} · <span className="text-brand-orange">{price}</span></span>
          <span className="block text-xs text-slate-500">{note}</span>
        </span>
      </button>
    );

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr,22rem]">
      <div className="space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <h2 className="h-display text-xl text-brand-navy">1 · How would you like it?</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {option("pickup", <Store className="h-5 w-5" />, "Pickup in store", settings?.pickup_note ?? "Collect from the store.", "Free", settings?.pickup_enabled ?? true)}
            {option("delivery", <Truck className="h-5 w-5" />, "Delivery", settings?.delivery_note ?? "Delivered to your door.", settings ? (settings.free_shipping_over != null && subtotal >= settings.free_shipping_over ? "Free" : money(settings.shipping_fee)) : "", settings?.delivery_enabled ?? true)}
          </div>
          {ful === "pickup" && stores.length > 1 && (
            <label className="mt-4 block">
              <span className="label">Collect from</span>
              <select value={storeId} onChange={(e) => setStoreId(e.target.value)} className="field">
                {stores.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.address_line1}</option>)}
              </select>
            </label>
          )}
          {ful === "pickup" && stores.length === 1 && (
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-600"><MapPin className="h-4 w-4 text-brand-orange" /> {stores[0]!.name}, {stores[0]!.address_line1}, {stores[0]!.city}</p>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <h2 className="h-display text-xl text-brand-navy">2 · Your details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2"><span className="label">Full name</span><input required autoComplete="name" value={f.name} onChange={set("name")} className="field" /></label>
            <label><span className="label">Phone</span><input required type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} className="field" /></label>
            <label><span className="label">Email</span><input required type="email" autoComplete="email" value={f.email} onChange={set("email")} className="field" /></label>
          </div>
          {ful === "delivery" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-6">
              <label className="sm:col-span-6"><span className="label">Address</span><input required autoComplete="address-line1" value={f.address1} onChange={set("address1")} className="field" /></label>
              <label className="sm:col-span-6"><span className="label">Apartment, suite <span className="font-normal text-slate-400">(optional)</span></span><input autoComplete="address-line2" value={f.address2} onChange={set("address2")} className="field" /></label>
              <label className="sm:col-span-3"><span className="label">City</span><input required autoComplete="address-level2" value={f.city} onChange={set("city")} className="field" /></label>
              <label className="sm:col-span-1"><span className="label">State</span><input required autoComplete="address-level1" value={f.state} onChange={set("state")} className="field" /></label>
              <label className="sm:col-span-2"><span className="label">ZIP</span><input required inputMode="numeric" autoComplete="postal-code" value={f.zip} onChange={set("zip")} className="field" /></label>
            </div>
          )}
          <label className="mt-4 block"><span className="label">Notes <span className="font-normal text-slate-400">(optional)</span></span><textarea rows={2} value={f.notes} onChange={set("notes")} className="field resize-none" /></label>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
          <h2 className="h-display text-xl text-brand-navy">3 · Payment</h2>
          {ful === "pickup" ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Wallet className="h-5 w-5 text-brand-orange" /> Pay when you collect — cash or card at the counter.</p>
          ) : (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {([["card_on_delivery", "Card on delivery", <CreditCard key="c" className="h-5 w-5" />], ["cash_on_delivery", "Cash on delivery", <Wallet key="w" className="h-5 w-5" />]] as const).map(([k, t, icon]) => (
                <button key={k} type="button" onClick={() => setPay(k)} aria-pressed={pay === k} className={`flex flex-1 items-center gap-3 rounded-2xl border-2 p-4 text-left font-bold text-brand-navy ${pay === k ? "border-brand-blue bg-brand-blue/5" : "border-slate-200"}`}>
                  {icon} {t}
                </button>
              ))}
            </div>
          )}
          <p className="mt-3 text-xs text-slate-400">No card details are taken online.</p>
        </section>
      </div>

      <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:sticky lg:top-28">
        <h2 className="h-display text-xl text-brand-navy">Your order</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {lines.map((l) => (
            <li key={l.item_id} className="flex justify-between gap-3"><span className="min-w-0 text-slate-600">{l.name} <span className="text-slate-400">× {l.quantity}</span></span><span className="shrink-0 tabular-nums">{money(l.price * l.quantity)}</span></li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">{ful === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="tabular-nums">{shipping === 0 ? "Free" : money(shipping)}</dd></div>
          <div className="flex justify-between text-base font-bold text-brand-navy"><dt>Total</dt><dd className="tabular-nums">{money(subtotal + shipping)}</dd></div>
        </dl>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-brand-red">{error}</p>}
        <button type="submit" disabled={busy || (settings ? !settings.is_accepting_orders : false)} className="btn-primary mt-5 w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Place order
        </button>
        <p className="mt-3 text-center text-xs text-slate-400">Prices are checked by our system when you order.</p>
      </aside>
    </form>
  );
}
