import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BadgeCheck, CalendarCheck, ChevronLeft, Phone, Smartphone, Wrench } from "lucide-react";
import { buildDevices, buildRepairs, deviceName } from "@/lib/build-data";
import { SITE, ADDRESS_ONE_LINE } from "@/lib/site";
import { PHOTOS } from "@/lib/photos";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await buildDevices()).map((d) => ({ slug: d.slug }));
}

async function find(slug: string) {
  return (await buildDevices()).find((d) => d.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const d = await find(params.slug);
  if (!d) return {};
  const name = deviceName(d);
  return {
    title: `${name} Repair in Bakersfield`,
    description: `${name} screen, battery, charging port, camera and speaker repair at Mobile & Print, ${ADDRESS_ONE_LINE}. Book online — we confirm the price before any work starts.`,
    alternates: { canonical: `/devices/${d.slug}/` },
  };
}

const book = (device: string, repair?: string) => {
  const q = new URLSearchParams({ device });
  if (repair) q.set("repair", repair);
  return `/book/?${q.toString()}`;
};

export default async function DevicePage({ params }: { params: { slug: string } }) {
  const d = await find(params.slug);
  if (!d) notFound();
  const [repairs, all] = await Promise.all([buildRepairs(), buildDevices()]);
  const name = deviceName(d);
  const bookName = `${d.brand} ${d.model}`.replace(/^Apple /, "");
  const siblings = all.filter((x) => x.brand === d.brand && x.series === d.series && x.slug !== d.slug).slice(0, 12);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${name} repair`,
    serviceType: "Cell phone repair",
    areaServed: "Bakersfield, CA",
    provider: { "@type": "LocalBusiness", name: SITE.name, telephone: SITE.phone, address: ADDRESS_ONE_LINE, url: SITE.url },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden bg-brand-navy text-white">
        <img aria-hidden src={PHOTOS.repairBench.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/40" />
        <div className="container-x relative py-14 sm:py-20">
          <Link href="/devices/" className="inline-flex items-center gap-1 text-sm font-semibold text-white/70 hover:text-white"><ChevronLeft className="h-4 w-4" /> All devices</Link>
          <div className="mt-5"><span className="eyebrow-dark"><Smartphone className="h-3.5 w-3.5" /> {d.brand}{d.series ? ` · ${d.series}` : ""}{d.release_year ? ` · ${d.release_year}` : ""}</span></div>
          <h1 className="h-display mt-4 text-4xl leading-[1.05] sm:text-6xl">{name} repair</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            Fixed at our bench in downtown Bakersfield. Choose the repair below — we confirm the price for your {name} and the part quality before any work starts.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={book(bookName)} className="btn-primary !px-7 !py-3.5"><CalendarCheck className="h-5 w-5" /> Book a {name} repair</Link>
            <a href={SITE.phoneHref} className="btn-ghost !px-7 !py-3.5"><Phone className="h-5 w-5" /> {SITE.phone}</a>
          </div>
        </div>
      </section>

      <section className="container-x py-12 sm:py-16">
        <h2 className="h-display text-3xl text-brand-navy">Repairs for the {name}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {repairs.map((r) => (
            <Link key={r.key} href={book(bookName, r.name)} className="group flex gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-orange">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-orange/10 text-brand-orange transition group-hover:bg-brand-orange group-hover:text-white"><Wrench className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block font-bold text-brand-navy">{r.name.replace(" — ", " · ")}</span>
                {r.description && <span className="mt-1 line-clamp-2 block text-sm text-slate-500">{r.description}</span>}
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-blue">Book this <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
              </span>
            </Link>
          ))}
        </div>
        <ul className="mt-10 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
          {["You choose the part quality and the price that goes with it", "The price is confirmed with you before any work starts", "Print, shop or grab a coffee while you wait"].map((t) => (
            <li key={t} className="flex items-start gap-2"><BadgeCheck className="h-5 w-5 shrink-0 text-emerald-600" /> {t}</li>
          ))}
        </ul>

        {siblings.length > 0 && (
          <div className="mt-14">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Other {d.series ?? d.brand} models</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {siblings.map((s) => (
                <Link key={s.slug} href={`/devices/${s.slug}/`} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:border-brand-blue hover:text-brand-blue">{s.model}</Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
