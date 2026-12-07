"use client";

import { useEffect, useState } from "react";
import { CountUp } from "./Photo";
import { loadDevices, loadMenu, loadRepairTypes } from "@/lib/api";

/** A row of numbers from the shop's own database, counting up into view. */
export function LiveStats() {
  const [models, setModels] = useState(600);
  const [repairs, setRepairs] = useState(12);
  const [menu, setMenu] = useState(18);

  useEffect(() => {
    loadDevices().then((d) => setModels(d.length)).catch(() => {});
    loadRepairTypes().then((t) => setRepairs(t.filter((x) => x.key !== "labour").length)).catch(() => {});
    loadMenu().then((m) => m.length && setMenu(m.length)).catch(() => {});
  }, []);

  const STATS = [
    { n: models, suffix: "+", label: "phone models we repair" },
    { n: repairs, suffix: "", label: "kinds of phone repair" },
    { n: menu, suffix: "", label: "print, office & café items on the board" },
    { n: 6, suffix: "", label: "days a week, downtown" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-white/10 lg:grid-cols-4">
      {STATS.map((s) => (
        <div key={s.label} className="bg-brand-navy/60 p-6 backdrop-blur-md sm:p-8">
          <dt className="sr-only">{s.label}</dt>
          <dd>
            <CountUp to={s.n} suffix={s.suffix} className="h-display block text-4xl text-white sm:text-5xl" />
            <span className="mt-2 block text-sm text-white/70">{s.label}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
