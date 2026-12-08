"use client";

import { useOpenStatus } from "@/lib/useStore";

/**
 * A live "Open now · until 5 PM" pill, in the shop's own time zone.
 * It never wraps: the label stays on one line at any screen size or zoom.
 * `compact` is the plain, pill-less version used in the thin top strip.
 */
export function OpenBadge({ dark = false, compact = false, className = "" }: { dark?: boolean; compact?: boolean; className?: string }) {
  const s = useOpenStatus();
  const base = compact
    ? dark ? "text-white/85" : "text-slate-700"
    : dark ? "border border-white/15 bg-white/5 px-3 py-1.5 text-white" : "border border-slate-200 bg-white px-3 py-1.5 text-slate-700";
  if (!s) {
    return <span className={`inline-flex h-[1.5em] w-[11em] max-w-full shrink-0 animate-pulse rounded-full ${compact ? (dark ? "bg-white/10" : "bg-slate-100") : base} text-xs ${className}`} aria-hidden />;
  }
  const dot = s.open ? (s.closingSoon ? "bg-brand-yellow" : "bg-emerald-400") : "bg-brand-red";
  return (
    <span className={`inline-flex max-w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-full text-xs font-semibold leading-none ${base} ${className}`} role="status">
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        {s.open && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dot}`} />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dot}`} />
      </span>
      <span className="truncate">{s.label}</span>
    </span>
  );
}
