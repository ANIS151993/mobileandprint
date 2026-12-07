"use client";

import { useOpenStatus } from "@/lib/useStore";

/** A live "Open now · until 5 PM" pill, in the shop's own time zone. */
export function OpenBadge({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  const s = useOpenStatus();
  const base = dark ? "border-white/15 bg-white/5 text-white" : "border-slate-200 bg-white text-slate-700";
  if (!s) {
    return <span className={`inline-flex h-8 w-44 animate-pulse rounded-full border ${base} ${className}`} aria-hidden />;
  }
  const dot = s.open ? (s.closingSoon ? "bg-brand-yellow" : "bg-emerald-400") : "bg-brand-red";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${base} ${className}`} role="status">
      <span className="relative flex h-2.5 w-2.5">
        {s.open && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dot}`} />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dot}`} />
      </span>
      {s.label}
    </span>
  );
}
