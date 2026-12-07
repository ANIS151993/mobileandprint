import type { Metadata } from "next";
import { Camera } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PHOTOS } from "@/lib/photos";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Photo Credits",
  description: "Where the photos on the Mobile & Print website come from.",
  alternates: { canonical: "/credits/" },
  robots: { index: false },
};

export default function CreditsPage() {
  const list = Object.values(PHOTOS);
  return (
    <>
      <PageHero eyebrow={<><Camera className="h-3.5 w-3.5" /> Photo credits</>} title="Thanks to the photographers">
        The repair photos were supplied by Mobile &amp; Print. The others are free-licence photos (CC0, public domain, the Unsplash Licence or the Pexels Licence).
      </PageHero>
      <section className="container-x py-14">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.src} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-card">
              <img src={p.sm} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-brand-navy">{p.alt}</p>
                <p className="mt-1 text-slate-600">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-brand-blue hover:underline">{p.credit} · {p.source}</a>
                  ) : (
                    <>{p.credit} · {p.source}</>
                  )}
                </p>
                <p className="text-xs text-slate-400">{p.license}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-center text-sm text-slate-500">
          Website by <a href={SITE.developer.url} target="_blank" rel="noopener" className="font-semibold text-brand-blue hover:underline">{SITE.developer.name}</a>.
        </p>
      </section>
    </>
  );
}
