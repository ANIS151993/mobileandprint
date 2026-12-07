"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, Navigation, Phone, Star } from "lucide-react";
import { DAYS, DAY_NAMES, SITE, type DayKey } from "@/lib/site";
import { shopNow } from "@/lib/hours";
import { useStores } from "@/lib/useStore";
import { OpenBadge } from "./OpenBadge";
import { Reveal } from "./Motion";

/** Address, live hours (today highlighted), map, directions — and the review QR. */
export function VisitCard({ showReview = true }: { showReview?: boolean }) {
  const { main } = useStores();
  const [today, setToday] = useState<DayKey | null>(null);
  useEffect(() => setToday(shopNow(SITE.timeZone).day), []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr,1.15fr]">
      <Reveal className="flex flex-col gap-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-card sm:p-9">
          <span className="eyebrow"><MapPin className="h-3.5 w-3.5" /> Visit us</span>
          <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-4xl">Come say hello</h2>
          <p className="mt-3 text-lg text-slate-700">
            {main.address_line1}<br />{main.city}, {main.state} {main.zip}
          </p>
          <div className="mt-4"><OpenBadge /></div>

          <dl className="mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-100">
            {DAYS.map((d) => (
              <div key={d} className={`flex items-center justify-between px-4 py-2.5 text-sm ${today === d ? "bg-brand-blue/5 font-bold text-brand-blue" : "text-slate-600"}`}>
                <dt className="flex items-center gap-2">
                  {today === d && <Clock className="h-3.5 w-3.5" />}
                  {DAY_NAMES[d]}{today === d && " (today)"}
                </dt>
                <dd className={main.hours[d] === "Closed" && today !== d ? "text-slate-400" : ""}>{main.hours[d]}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-blue flex-1">
              <Navigation className="h-4 w-4" /> Get directions
            </a>
            <a href={SITE.phoneHref} className="btn-outline flex-1">
              <Phone className="h-4 w-4" /> {main.phone ?? SITE.phone}
            </a>
          </div>
        </div>

        {showReview && (
          <div className="flex items-center gap-5 rounded-[28px] bg-gradient-to-br from-brand-blue to-brand-navy p-6 text-white shadow-glow">
            <img src="/images/google-review-qr.png" alt="QR code to review Mobile & Print on Google" className="h-28 w-28 shrink-0 rounded-xl bg-white p-2 [image-rendering:pixelated]" width={112} height={112} />
            <div>
              <p className="flex gap-0.5 text-brand-yellow" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </p>
              <h3 className="h-display mt-2 text-xl">Enjoyed your visit?</h3>
              <p className="mt-1 text-sm text-white/75">Scan to leave us a Google review — it helps neighbours find us.</p>
            </div>
          </div>
        )}
      </Reveal>

      <Reveal delay={0.1} className="min-h-[22rem] overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100 shadow-card">
        <iframe
          title="Map to Mobile & Print, 1415 18th Street, Suite 120, Bakersfield"
          src={SITE.mapsEmbed}
          className="h-full min-h-[22rem] w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </Reveal>
    </div>
  );
}
