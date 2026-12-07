import { DAYS, type DayKey, type Hours } from "./site";

/** "8 AM", "11:30 PM" → minutes after midnight. */
function toMinutes(t: string): number | null {
  const m = t.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + Number(m[2] ?? 0);
}

/** "8 AM – 5 PM" → [480, 1020]; "Closed" → null. */
export function parseRange(s: string | undefined): [number, number] | null {
  if (!s || /closed/i.test(s)) return null;
  const parts = s.split(/\s*[–—-]\s*/);
  if (parts.length !== 2) return null;
  const a = toMinutes(parts[0]);
  const b = toMinutes(parts[1]);
  return a == null || b == null ? null : [a, b];
}

/** The day and minute right now in the shop's time zone. */
export function shopNow(timeZone: string, at = new Date()): { day: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23",
  }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday").slice(0, 3) as DayKey;
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function fmt(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${ap}` : `${h12} ${ap}`;
}

export interface OpenStatus {
  open: boolean;
  /** "Open now · until 5 PM" / "Closed · opens Monday 8 AM". */
  label: string;
  /** Closes within the hour. */
  closingSoon: boolean;
}

export function openStatus(hours: Hours, timeZone: string, at = new Date()): OpenStatus {
  const { day, minutes } = shopNow(timeZone, at);
  const today = parseRange(hours[day]);
  if (today && minutes >= today[0] && minutes < today[1]) {
    return { open: true, label: `Open now · until ${fmt(today[1])}`, closingSoon: today[1] - minutes <= 60 };
  }
  // Later today, or the next day that opens.
  if (today && minutes < today[0]) {
    return { open: false, label: `Closed · opens today ${fmt(today[0])}`, closingSoon: false };
  }
  const i = DAYS.indexOf(day);
  for (let k = 1; k <= 7; k++) {
    const d = DAYS[(i + k) % 7];
    const r = parseRange(hours[d]);
    if (r) {
      const when = k === 1 ? "tomorrow" : ({ Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" } as const)[d];
      return { open: false, label: `Closed · opens ${when} ${fmt(r[0])}`, closingSoon: false };
    }
  }
  return { open: false, label: "Closed", closingSoon: false };
}
