"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Megaphone, TriangleAlert, X } from "lucide-react";
import { loadSiteSettings, loadSitePhotos, sitePhotoUrl, type SitePhoto, type SiteSettings } from "@/lib/api";
import { Gallery } from "@/components/Photo";

function useSite() {
  const [s, setS] = useState<SiteSettings | null>(null);
  useEffect(() => {
    loadSiteSettings().then(setS);
  }, []);
  return s;
}

const DISMISS_KEY = "mp-announce-dismissed";

/** The announcement bar the shop sets in the admin. Dismissable per message. */
export function AnnouncementBar() {
  const s = useSite();
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    if (!s?.announce_on) return;
    let dismissed = "";
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) ?? "";
    } catch { /* fine */ }
    setHidden(dismissed === s.announce_text);
  }, [s]);

  const show = !!s?.announce_on && !hidden;
  const href = s?.announce_link_href ?? null;
  const external = href?.startsWith("https://");
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden bg-gradient-to-r from-brand-orange to-[#f28c28] text-white"
          role="region"
          aria-label="Announcement"
        >
          <div className="container-x flex items-center gap-3 py-2.5 text-sm">
            <Megaphone className="hidden h-4 w-4 shrink-0 sm:block" />
            <p className="min-w-0 flex-1 font-semibold">
              {s!.announce_text}
              {href && (
                external ? (
                  <a href={href} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-1 underline underline-offset-2">
                    {s!.announce_link_label ?? "Learn more"} <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link href={href} className="ml-2 inline-flex items-center gap-1 underline underline-offset-2">
                    {s!.announce_link_label ?? "Learn more"} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )
              )}
            </p>
            <button
              type="button"
              aria-label="Dismiss announcement"
              onClick={() => {
                setHidden(true);
                try {
                  localStorage.setItem(DISMISS_KEY, s!.announce_text ?? "");
                } catch { /* fine */ }
              }}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A special notice (holiday hours, closures) — renders nothing when off. */
export function SpecialNotice({ className = "" }: { className?: string }) {
  const s = useSite();
  if (!s?.notice_on) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      role="note"
      className={`flex items-start gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-5 text-amber-900 shadow-card sm:p-6 ${className}`}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-400/20 text-amber-700"><TriangleAlert className="h-5 w-5" /></span>
      <div className="min-w-0">
        <p className="font-bold">{s.notice_title ?? "Please note"}</p>
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{s.notice_text}</p>
      </div>
    </motion.div>
  );
}

/** The shop's own photos, added in the admin. Hidden when there are none. */
export function ShopPhotos({ title = "Inside Mobile & Print", eyebrow = "Our shop", className = "py-16 lg:py-20" }: { title?: string; eyebrow?: string; className?: string }) {
  const [photos, setPhotos] = useState<SitePhoto[]>([]);
  useEffect(() => {
    loadSitePhotos().then(setPhotos).catch(() => {});
  }, []);
  if (photos.length === 0) return null;
  return (
    <section className={`container-x ${className}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-4xl">{title}</h2>
      <Gallery
        className="mt-8 grid auto-rows-[12rem] grid-cols-2 gap-3 sm:auto-rows-[15rem] sm:gap-4 lg:grid-cols-4"
        photos={photos.map((p, i) => ({
          src: sitePhotoUrl(p.path),
          alt: p.caption ?? "Mobile & Print store photo",
          caption: p.caption ?? undefined,
          span: photos.length >= 3 && i === 0 ? "col-span-2 row-span-2" : "",
        }))}
      />
    </section>
  );
}
