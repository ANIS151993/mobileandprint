"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, Check, Loader2, Package, Search, Store, Truck, Wrench, X } from "lucide-react";
import { lookupBooking, lookupOrder, lookupRepair, money, type BookingStatus, type OrderStatus, type RepairStatus } from "@/lib/api";
import { SITE } from "@/lib/site";
import { RepairNotes } from "./RepairNotes";

type Tab = "order" | "booking" | "repair";

const ORDER_STEPS = {
  delivery: [["placed", "Order placed"], ["packing", "Being packed"], ["shipped", "On its way"], ["delivered", "Delivered"]],
  pickup: [["placed", "Order placed"], ["packing", "Being prepared"], ["shipped", "Ready for pickup"], ["delivered", "Collected"]],
} as const;

const REPAIR_STEPS = [["in_repair", "In the shop"], ["ready", "Ready to collect"], ["collected", "Collected"]] as const;
const day = (v: string) => new Date(v.length === 10 ? `${v}T12:00:00` : v).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const BOOKING_LABEL: Record<BookingStatus["status"], string> = {
  pending: "Received — we'll be in touch",
  replied: "We've replied — please confirm",
  confirmed: "Confirmed",
  declined: "We couldn't take this booking",
  completed: "Completed",
};

/** Look up a repair (ticket + phone or email), a repair booking (reference + phone or email) or an order. */
export function StatusClient() {
  const [tab, setTab] = useState<Tab>("repair");
  const [ref, setRef] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [booking, setBooking] = useState<BookingStatus | null>(null);
  const [repair, setRepair] = useState<RepairStatus | null>(null);

  const run = async (t: Tab, r: string, c: string) => {
    setBusy(true);
    setError(null);
    setOrder(null);
    setBooking(null);
    setRepair(null);
    try {
      if (t === "order") {
        const o = await lookupOrder(r.trim(), c.trim());
        if (!o) setError("We couldn't find that order. Check the number and use the phone or email you ordered with.");
        setOrder(o);
      } else if (t === "repair") {
        const rep = await lookupRepair(r.trim(), c.trim());
        if (!rep) setError("We couldn't find that repair. Check the 8-character ticket number on your receipt and use the phone or email you gave us.");
        setRepair(rep);
      } else {
        const b = await lookupBooking(r.trim(), c.trim());
        if (!b) setError("We couldn't find that booking. Check the reference and use the phone or email you booked with.");
        setBooking(b);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const o = q.get("order");
    const b = q.get("booking");
    const rp = q.get("repair");
    const c = q.get("c") ?? "";
    const v = o ?? b ?? rp;
    if (v) {
      const t: Tab = o ? "order" : b ? "booking" : "repair";
      setTab(t);
      setRef(v);
      setContact(c);
      if (c) void run(t, v, c);
    }
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-card sm:p-8">
        <div role="tablist" className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5">
          {([["repair", "Repair", Wrench], ["booking", "Booking", CalendarCheck], ["order", "Order", Package]] as const).map(([k, label, Icon]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => { setTab(k); setError(null); setOrder(null); setBooking(null); setRepair(null); }}
              className={`flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-1 py-2.5 text-sm font-bold transition ${tab === k ? "bg-white text-brand-navy shadow" : "text-slate-500"}`}
            >
              <Icon className="h-4 w-4 shrink-0" /> {label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); void run(tab, ref, contact); }}
          className="mt-5 grid gap-4 sm:grid-cols-[1fr,1fr,auto] sm:items-end"
        >
          <label>
            <span className="label">{tab === "order" ? "Order number" : tab === "booking" ? "Booking reference" : "Ticket number"}</span>
            <input required value={ref} onChange={(e) => setRef(e.target.value)} placeholder={tab === "order" ? "MP-26-00012" : "e.g. 3F9A1C2B"} className="field uppercase" />
          </label>
          <label>
            <span className="label">Phone or email used</span>
            <input required value={contact} onChange={(e) => setContact(e.target.value)} className="field" />
          </label>
          <button type="submit" disabled={busy} className="btn-primary h-[3.05rem]">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Check
          </button>
        </form>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-brand-red">{error}</p>}
      </div>

      {order && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[28px] border border-slate-200 bg-white p-5 shadow-card sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="h-display text-2xl text-brand-navy">Order {order.order_number}</h2>
            <p className="text-sm text-slate-500">Placed {new Date(order.placed_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
          </div>
          {order.status === "cancelled" ? (
            <p className="mt-5 flex items-start gap-2 rounded-2xl bg-slate-100 p-4 text-sm text-slate-700"><X className="h-5 w-5 shrink-0 text-brand-red" /> This order was cancelled{order.cancelled_reason ? `: ${order.cancelled_reason}` : "."}</p>
          ) : (
            <ol className="mt-6 grid grid-cols-4 gap-2">
              {ORDER_STEPS[order.fulfilment].map(([k, label], n) => {
                const at = ORDER_STEPS[order.fulfilment].findIndex(([x]) => x === order.status);
                const on = n <= at;
                return (
                  <li key={k} className="text-center">
                    <span className={`mx-auto grid h-9 w-9 place-items-center rounded-full ${on ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"}`}>
                      {on ? <Check className="h-4 w-4" /> : n + 1}
                    </span>
                    <span className={`mt-2 block text-[11px] font-semibold leading-tight sm:text-xs ${on ? "text-brand-navy" : "text-slate-400"}`}>{label}</span>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mt-6 flex items-start gap-2 text-sm text-slate-600">
            {order.fulfilment === "pickup" ? <Store className="h-5 w-5 shrink-0 text-brand-orange" /> : <Truck className="h-5 w-5 shrink-0 text-brand-blue" />}
            {order.fulfilment === "pickup" ? `Pickup at ${order.pickup_store ?? SITE.name}${order.pickup_address ? `, ${order.pickup_address}` : ""}.` : "Delivery to your address."}
            {order.tracking_note ? ` ${order.tracking_note}` : ""}
          </p>
          <ul className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
            {order.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-3"><span className="text-slate-600">{l.name} × {l.quantity}</span><span className="tabular-nums">{money(Number(l.line_total))}</span></li>
            ))}
            <li className="flex justify-between gap-3 pt-2 font-bold text-brand-navy"><span>Total</span><span className="tabular-nums">{money(Number(order.total))}</span></li>
          </ul>
        </motion.div>
      )}

      {repair && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[28px] border border-slate-200 bg-white p-5 shadow-card sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="h-display text-2xl text-brand-navy">Repair {repair.reference}</h2>
            <p className="text-sm text-slate-500">Dropped off {day(repair.received_at)}</p>
          </div>
          {repair.status === "cancelled" ? (
            <p className="mt-5 flex items-start gap-2 rounded-2xl bg-slate-100 p-4 text-sm text-slate-700"><X className="h-5 w-5 shrink-0 text-brand-red" /> This repair ticket was cancelled.</p>
          ) : (
            <ol className="mt-6 grid grid-cols-3 gap-2">
              {REPAIR_STEPS.map(([k, label], n) => {
                const at = REPAIR_STEPS.findIndex(([x]) => x === repair.status);
                const on = n <= at;
                return (
                  <li key={k} className="text-center">
                    <span className={`mx-auto grid h-9 w-9 place-items-center rounded-full ${on ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"}`}>
                      {on ? <Check className="h-4 w-4" /> : n + 1}
                    </span>
                    <span className={`mt-2 block text-[11px] font-semibold leading-tight sm:text-xs ${on ? "text-brand-navy" : "text-slate-400"}`}>{label}</span>
                  </li>
                );
              })}
            </ol>
          )}
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            {repair.device && <div><dt className="text-slate-400">Device</dt><dd className="font-semibold text-brand-navy">{repair.device}</dd></div>}
            {repair.work && <div><dt className="text-slate-400">Work</dt><dd className="text-slate-700">{repair.work}</dd></div>}
            {repair.amount_due != null && <div><dt className="text-slate-400">Amount due</dt><dd className="font-semibold text-brand-navy">{money(Number(repair.amount_due))} <span className="font-normal text-slate-500">plus tax where it applies</span></dd></div>}
            {repair.collected_at && <div><dt className="text-slate-400">Collected</dt><dd className="text-slate-700">{day(repair.collected_at)}{repair.paid != null ? ` · paid ${money(Number(repair.paid))}` : ""}</dd></div>}
            {repair.status === "collected" && (
              <div><dt className="text-slate-400">Warranty</dt><dd className="text-slate-700">
                {repair.warranty_expires
                  ? new Date(`${repair.warranty_expires}T23:59:59`) >= new Date() ? `Until ${day(repair.warranty_expires)}` : `Ended ${day(repair.warranty_expires)}`
                  : "None on this repair"}
              </dd></div>
            )}
          </dl>
          <p className="mt-5 flex items-start gap-2 text-sm text-slate-600">
            <Store className="h-5 w-5 shrink-0 text-brand-orange" />
            {repair.store ?? SITE.name}{repair.store_address ? `, ${repair.store_address}` : ""} ·{" "}
            <a href={repair.store_phone ? `tel:${repair.store_phone.replace(/[^\d+]/g, "")}` : SITE.phoneHref} className="font-semibold text-brand-blue">{repair.store_phone ?? SITE.phone}</a>
          </p>
          <RepairNotes key={repair.reference} reference={repair.reference} contact={contact} initial={repair.messages ?? []} canWrite={!!repair.can_message} />
        </motion.div>
      )}

      {booking && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[28px] border border-slate-200 bg-white p-5 shadow-card sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="h-display text-2xl text-brand-navy">Booking {booking.reference}</h2>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${booking.status === "declined" ? "bg-slate-100 text-slate-600" : booking.status === "pending" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
              {BOOKING_LABEL[booking.status] ?? booking.status}
            </span>
          </div>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-400">Store</dt><dd className="font-semibold text-brand-navy">{booking.store ?? SITE.name}</dd></div>
            <div><dt className="text-slate-400">Preferred time</dt><dd className="font-semibold text-brand-navy">{booking.preferred_at ? new Date(booking.preferred_at).toLocaleString("en-US", { timeZone: SITE.timeZone, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "Any time"}</dd></div>
            <div className="sm:col-span-2"><dt className="text-slate-400">What you told us</dt><dd className="text-slate-700">{booking.issue}</dd></div>
          </dl>
          {booking.reply && (
            <div className="mt-5 rounded-2xl bg-brand-blue/5 p-4 text-sm">
              <p className="font-bold text-brand-navy">Message from the store</p>
              <p className="mt-1 whitespace-pre-line text-slate-700">{booking.reply}</p>
            </div>
          )}
          <p className="mt-5 text-sm text-slate-500">
            Questions? Call <a href={booking.store_phone ? `tel:${booking.store_phone.replace(/[^\d+]/g, "")}` : SITE.phoneHref} className="font-semibold text-brand-blue">{booking.store_phone ?? SITE.phone}</a>.
          </p>
        </motion.div>
      )}

      <p className="mt-8 text-center text-sm text-slate-500">
        Don&rsquo;t have a booking yet? <Link href="/book/" className="inline-flex items-center gap-1 font-semibold text-brand-blue hover:underline"><CalendarCheck className="h-4 w-4" /> Book a repair</Link>
      </p>
    </div>
  );
}
