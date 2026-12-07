"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import { loadMenu, money, type MenuItem } from "@/lib/api";

type Dept = MenuItem["department"];

let shared: Promise<MenuItem[]> | null = null;
function menu() {
  shared ??= loadMenu().catch((e) => {
    shared = null;
    throw e;
  });
  return shared;
}

/**
 * The shop's price board, read live from the database: change a price in
 * Inventory and the website shows it on the next visit.
 */
export function PriceBoard({
  departments,
  dark = false,
  limitPerCategory,
  emptyNote = "Ask at the counter for today's prices.",
}: {
  departments: Dept[];
  dark?: boolean;
  limitPerCategory?: number;
  emptyNote?: string;
}) {
  const [rows, setRows] = useState<MenuItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    menu()
      .then((m) => live && setRows(m.filter((r) => departments.includes(r.department))))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departments.join(",")]);

  const card = dark ? "border-white/10 bg-white/[0.04] text-white" : "border-slate-200 bg-white text-slate-800 shadow-card";
  const muted = dark ? "text-white/60" : "text-slate-500";

  if (failed || (rows && rows.length === 0)) {
    return (
      <div className={`flex items-start gap-3 rounded-3xl border p-6 ${card}`}>
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
        <p className={muted}>{emptyNote}</p>
      </div>
    );
  }

  if (!rows) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className={`rounded-3xl border p-6 ${card}`}>
            <div className={`h-5 w-40 animate-pulse rounded ${dark ? "bg-white/10" : "bg-slate-200"}`} />
            {[0, 1, 2, 3].map((j) => (
              <div key={j} className={`mt-4 h-4 animate-pulse rounded ${dark ? "bg-white/5" : "bg-slate-100"}`} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  const groups = new Map<string, MenuItem[]>();
  for (const r of [...rows].sort((a, b) => a.category_sort - b.category_sort)) {
    groups.set(r.category, [...(groups.get(r.category) ?? []), r]);
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {[...groups.entries()].map(([cat, items], gi) => (
        <motion.div
          key={cat}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: gi * 0.06, duration: 0.5 }}
          className={`rounded-3xl border p-6 ${card}`}
        >
          <h3 className="h-display text-lg">{cat}</h3>
          <ul className="mt-4 space-y-2.5">
            {(limitPerCategory ? items.slice(0, limitPerCategory) : items).map((it) => (
              <li key={it.name} className="flex items-baseline gap-3 text-[15px]">
                <span className="min-w-0">{it.name}</span>
                <span aria-hidden className={`mb-1 flex-1 border-b border-dotted ${dark ? "border-white/20" : "border-slate-300"}`} />
                <span className="shrink-0 font-bold tabular-nums text-brand-orange">{money(it.price)}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  );
}
