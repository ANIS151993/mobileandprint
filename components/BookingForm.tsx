"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Clock, Loader2, Lock, MapPin, Send, Smartphone, User, Wrench } from "lucide-react";
import { loadBookingSlots, loadRepairTypes, submitBooking, type RepairType, type SlotDay } from "@/lib/api";
import { parseRange } from "@/lib/hours";
import { DAYS, SITE, type DayKey } from "@/lib/site";
import { useStores } from "@/lib/useStore";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "error"; message: string } | { kind: "done"; ref: string };

/** A local "YYYY-MM-DD" in the shop's time zone, `days` from today. */
function shopDate(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: SITE.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** The weekday of a "YYYY-MM-DD" date. */
function weekday(date: string): DayKey {
  const [y, m, d] = date.split("-").map(Number);
  const js = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return DAYS[(js + 6) % 7];
}

/** Half-hour slots inside the day's hours, the last one an hour before closing. */
function slots(range: [number, number] | null): string[] {
  if (!range) return [];
  const out: string[] = [];
  for (let m = range[0]; m <= range[1] - 60; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

const label12 = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

/** "2026-12-08" + "09:30" in Los Angeles → an ISO instant. */
function toInstant(date: string, hhmm: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = hhmm.split(":").map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  // What the shop's clock reads at that UTC instant tells us its offset.
  const offsetAt = (t: number) => {
    const p = new Intl.DateTimeFormat("en-US", {
      timeZone: SITE.timeZone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(new Date(t));
    const n = (k: string) => Number(p.find((x) => x.type === k)?.value);
    return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute")) - t;
  };
  const first = wall - offsetAt(wall);
  return new Date(wall - offsetAt(first)).toISOString();
}

export function BookingForm() {
  const params = useSearchParams();
  const { main } = useStores();
  const [types, setTypes] = useState<RepairType[]>([]);
  const [device, setDevice] = useState(params.get("device") ?? "");
  const [repair, setRepair] = useState(params.get("repair") ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // When the shop takes slot bookings (set in the admin), its free slots come
  // from the server and a taken time can't be booked twice; otherwise the
  // times are worked out here from the opening hours.
  const [server, setServer] = useState<SlotDay[] | null>(null);
  const reloadSlots = () => { if (main.id) loadBookingSlots(main.id).then(setServer).catch(() => setServer(null)); };

  useEffect(() => {
    loadRepairTypes().then((t) => setTypes(t.filter((x) => x.key !== "labour"))).catch(() => {});
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reloadSlots, [main.id]);

  // The next 14 days the shop is open.
  const days = useMemo(() => {
    const out: { value: string; label: string; open: boolean }[] = [];
    if (server) {
      return server.map((d) => {
        const i = [0, 1].find((n) => shopDate(n) === d.date);
        const [, m, dd] = d.date.split("-").map(Number);
        return { value: d.date, label: `${i === 0 ? "Today" : i === 1 ? "Tomorrow" : weekday(d.date)} ${m}/${dd}`, open: d.slots.length > 0 };
      });
    }
    for (let i = 0; i < 21 && out.filter((d) => d.open).length < 14; i++) {
      const v = shopDate(i);
      const wd = weekday(v);
      const [, m, d] = v.split("-").map(Number);
      const open = parseRange(main.hours[wd]) != null;
      out.push({ value: v, label: `${i === 0 ? "Today" : i === 1 ? "Tomorrow" : wd} ${m}/${d}`, open });
    }
    return out;
  }, [main, server]);

  const timeSlots = useMemo(() => {
    if (!date) return [];
    if (server) return server.find((d) => d.date === date)?.slots.map((s) => s.at) ?? [];
    const all = slots(parseRange(main.hours[weekday(date)]));
    if (date !== shopDate(0)) return all;
    // Today: only slots at least an hour away.
    const nowLA = new Intl.DateTimeFormat("en-GB", { timeZone: SITE.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
    const [h, m] = nowLA.split(":").map(Number);
    const cutoff = h * 60 + m + 60;
    return all.filter((s) => {
      const [sh, sm] = s.split(":").map(Number);
      return sh * 60 + sm >= cutoff;
    });
  }, [date, main, server]);
  const timeLabel = (t: string) => server?.flatMap((d) => d.slots).find((s) => s.at === t)?.label ?? label12(t);

  useEffect(() => setTime(""), [date]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const fullName = String(f.get("fullName") ?? "").trim();
    const phone = String(f.get("phone") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const zipcode = String(f.get("zip") ?? "").trim() || SITE.address.zip;
    const notes = String(f.get("notes") ?? "").trim();
    const website = String(f.get("website") ?? "");

    if (website) return; // a bot filled the hidden field
    if (fullName.length < 2) return setStatus({ kind: "error", message: "Please enter your name." });
    if (phone.replace(/\D/g, "").length < 10) return setStatus({ kind: "error", message: "Please enter a phone number we can call — 10 digits." });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus({ kind: "error", message: "That email doesn't look right." });
    if (!device.trim()) return setStatus({ kind: "error", message: "Which phone is it? e.g. iPhone 13 or Galaxy S22." });
    if (!repair && notes.length < 5) return setStatus({ kind: "error", message: "Choose a repair, or tell us what's wrong." });

    const issue = [
      `Device: ${device.trim()}`,
      `Repair: ${repair || "Not sure — see notes"}`,
      notes && `Notes: ${notes}`,
      "Booked on mobileandprint.com",
    ].filter(Boolean).join("\n");

    setStatus({ kind: "sending" });
    try {
      const ref = await submitBooking({
        fullName,
        phone,
        email: email || null,
        zipcode,
        issue,
        preferredAt: date && time ? (server ? time : toInstant(date, time)) : null,
        storeId: main.id || null,
      });
      setStatus({ kind: "done", ref });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof Error && /taken/i.test(err.message)) {
        setTime("");
        reloadSlots();
        return setStatus({ kind: "error", message: "Sorry, that time has just been taken. Please pick another." });
      }
      setStatus({ kind: "error", message: `We couldn't send that just now. Please try again, or call us at ${SITE.phone}.` });
    }
  }

  if (status.kind === "done") {
    const when = date && time ? `${days.find((d) => d.value === date)?.label ?? date} at ${timeLabel(time)}` : null;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-2xl rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-card sm:p-12">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </motion.span>
        <h2 className="h-display mt-6 text-3xl text-brand-navy">Request received — thank you!</h2>
        <p className="mt-3 text-lg text-slate-600">
          We&rsquo;ll call you shortly to confirm{when ? <> your <strong>{when}</strong> visit</> : " a time"} and the price.
        </p>
        <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-slate-50 p-4 text-left text-sm text-slate-600">
          <p className="flex gap-2"><Smartphone className="h-4 w-4 shrink-0 text-brand-blue" /> {device}{repair ? ` · ${repair}` : ""}</p>
          <p className="mt-2 flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-brand-blue" /> {SITE.address.line1}, {SITE.address.city}</p>
        </div>
        <p className="mt-6 text-sm text-slate-500">
          Your booking reference: <span className="font-bold tracking-wider text-brand-navy">{status.ref.replace(/-/g, "").slice(0, 8).toUpperCase()}</span>
        </p>
        <a href={`/status/?booking=${status.ref.replace(/-/g, "").slice(0, 8).toUpperCase()}`} className="mt-2 inline-block text-sm font-semibold text-brand-blue hover:underline">Check its status any time →</a>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-blue">Back to home</Link>
          <Link href="/cafe/" className="btn-outline">See the coffee menu</Link>
        </div>
      </motion.div>
    );
  }

  const sending = status.kind === "sending";

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.4fr,1fr]">
      <div className="space-y-6 rounded-[28px] border border-slate-200 bg-white p-6 shadow-card sm:p-9">
        {/* Phone & repair */}
        <fieldset className="space-y-4">
          <legend className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-brand-blue"><Wrench className="h-4 w-4" /> Your repair</legend>
          <div>
            <label htmlFor="device" className="label">Phone make &amp; model</label>
            <input id="device" value={device} onChange={(e) => setDevice(e.target.value)} placeholder="e.g. iPhone 13 Pro, Galaxy S22" className="field" autoComplete="off" required />
          </div>
          <div>
            <span className="label">What needs fixing?</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {(types.length ? types.map((t) => t.name) : ["Screen", "Battery", "Charging Port", "Back Camera", "Other"]).map((name) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => setRepair(repair === name ? "" : name)}
                  aria-pressed={repair === name}
                  className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition ${repair === name ? "border-brand-orange bg-brand-orange text-white shadow-md shadow-brand-orange/25" : "border-slate-200 bg-white text-slate-600 hover:border-brand-orange hover:text-brand-orange"}`}
                >
                  {name.replace(" — ", " · ")}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="notes" className="label">Anything else? <span className="font-normal text-slate-400">(optional)</span></label>
            <textarea id="notes" name="notes" rows={3} maxLength={1500} placeholder="What happened, what you've noticed…" className="field resize-y" />
          </div>
        </fieldset>

        {/* You */}
        <fieldset className="space-y-4 border-t border-slate-100 pt-6">
          <legend className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-brand-blue"><User className="h-4 w-4" /> Your details</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="label">Full name</label>
              <input id="fullName" name="fullName" autoComplete="name" required className="field" />
            </div>
            <div>
              <label htmlFor="phone" className="label">Phone</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="(661) 555-0123" className="field" />
            </div>
            <div>
              <label htmlFor="email" className="label">Email <span className="font-normal text-slate-400">(optional)</span></label>
              <input id="email" name="email" type="email" autoComplete="email" className="field" />
            </div>
            <div>
              <label htmlFor="zip" className="label">ZIP code</label>
              <input id="zip" name="zip" inputMode="numeric" autoComplete="postal-code" maxLength={10} defaultValue={SITE.address.zip} className="field" />
            </div>
          </div>
          {/* Hidden from people; bots fill it. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        </fieldset>
      </div>

      {/* When */}
      <div className="space-y-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-brand-blue"><Clock className="h-4 w-4" /> When suits you? <span className="font-normal normal-case tracking-normal text-slate-400">(optional)</span></p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {days.map((d) => (
              <button
                type="button"
                key={d.value}
                disabled={!d.open}
                onClick={() => setDate(date === d.value ? "" : d.value)}
                aria-pressed={date === d.value}
                className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${!d.open ? "cursor-not-allowed border-dashed border-slate-200 text-slate-300 line-through" : date === d.value ? "border-brand-blue bg-brand-blue text-white" : "border-slate-200 text-slate-600 hover:border-brand-blue hover:text-brand-blue"}`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <AnimatePresence>
            {date && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <p className="mt-5 text-sm font-semibold text-slate-700">Time</p>
                {timeSlots.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">No times left that day — pick another.</p>
                ) : (
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {timeSlots.map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setTime(time === t ? "" : t)}
                        aria-pressed={time === t}
                        className={`rounded-xl border px-2 py-2 text-xs font-semibold tabular-nums transition ${time === t ? "border-brand-orange bg-brand-orange text-white" : "border-slate-200 text-slate-600 hover:border-brand-orange hover:text-brand-orange"}`}
                      >
                        {timeLabel(t)}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="rounded-[28px] bg-brand-navy p-6 text-white shadow-glow sm:p-8">
          <AnimatePresence>
            {status.kind === "error" && (
              <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mb-4 flex gap-2 rounded-xl bg-brand-red/15 p-3 text-sm text-red-100">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-300" /> {status.message}
              </motion.p>
            )}
          </AnimatePresence>
          <button type="submit" disabled={sending} className="btn-primary w-full !py-4 text-base">
            {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            {sending ? "Sending…" : "Request my repair"}
          </button>
          <p className="mt-4 flex gap-2 text-xs leading-relaxed text-white/60">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            We use your details only to contact you about this repair. Mobile &amp; Print is operated by {SITE.operator}
          </p>
        </div>
      </div>
    </form>
  );
}
