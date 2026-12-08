"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, MessageCircle, Phone, ShieldCheck, Smartphone } from "lucide-react";
import { loadUsedPhones, money, usedPhotoUrl, type UsedPhone } from "@/lib/api";
import { SITE } from "@/lib/site";

/**
 * Pre-owned phones bought in at the Mobile & Print counter, checked and ready
 * to sell. Each one is unique, so it is reserved by a quick chat or call and
 * paid for in store rather than put in the basket. Hidden when there are none.
 */
export function UsedPhones() {
  const [phones, setPhones] = useState<UsedPhone[]>([]);

  useEffect(() => {
    loadUsedPhones().then(setPhones).catch(() => {});
  }, []);

  if (phones.length === 0) return null;

  const ask = (p: UsedPhone) =>
    window.dispatchEvent(
      new CustomEvent("mp-open-chat", {
        detail: { message: `Hi, is the pre-owned ${p.brand} ${p.model}${p.storage_size ? ` ${p.storage_size}` : ""} (${money(p.list_price)}) still available? I'd like to reserve it.` },
      }),
    );

  return (
    <section id="pre-owned" className="mt-14 scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Pre-owned</p>
          <h2 className="h-display mt-2 text-2xl text-brand-navy sm:text-3xl">Checked pre-owned phones</h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Each one is inspected in our shop before it goes on sale. One of a kind, so reserve it with a quick message and pay when you pick it up.
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700"><ShieldCheck className="h-4 w-4" /> Inspected in store</p>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {phones.map((p, i) => {
          const photo = p.photos?.[0]?.path;
          return (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 6) * 0.05 }}
              className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card"
            >
              <div className="relative grid aspect-[4/3] place-items-center bg-slate-50">
                {photo ? (
                  <img src={usedPhotoUrl(photo)} alt={`${p.brand} ${p.model}`} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <Smartphone className="h-14 w-14 text-slate-300" />
                )}
                {p.grade && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brand-navy shadow">
                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" /> Grade {p.grade}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold text-brand-navy">{p.brand} {p.model}</h3>
                <p className="text-sm text-slate-500">{[p.storage_size, p.colour].filter(Boolean).join(" · ")}</p>
                {p.description && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.description}</p>}
                <div className="mt-auto pt-4">
                  <p className="h-display text-2xl text-brand-navy">{money(p.list_price)}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => ask(p)} className="btn-primary !px-3 !py-2.5 text-sm"><MessageCircle className="h-4 w-4" /> Reserve</button>
                    <a href={p.store_phone ? `tel:${p.store_phone.replace(/[^\d+]/g, "")}` : SITE.phoneHref} className="btn-outline !px-3 !py-2.5 text-sm"><Phone className="h-4 w-4" /> Call</a>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
