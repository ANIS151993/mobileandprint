import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Layers, Mail, Printer, ScanLine, Scissors, Smartphone, Usb } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PriceBoard } from "@/components/PriceBoard";
import { Reveal, SpotlightCard } from "@/components/Motion";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Printing, Copying & Scanning",
  description:
    "Black & white and colour printing and copies from letter to 11×17, scan to email or USB, fax, lamination, binding and trimming at Mobile & Print, downtown Bakersfield.",
  alternates: { canonical: "/print/" },
};

const SERVICES = [
  { icon: Printer, title: "Printing", body: "Black & white or full colour, letter, legal and 11×17. Documents, flyers, forms and photos." },
  { icon: FileText, title: "Copies", body: "One page or a stack — single copies to bulk runs, sorted the way you need them." },
  { icon: ScanLine, title: "Scan & fax", body: "Scan to email or USB, and send faxes within the US." },
  { icon: Layers, title: "Lamination", body: "Protect IDs, menus, signs and certificates." },
  { icon: Scissors, title: "Binding & trimming", body: "Spiral binding for reports and booklets; cutting and trimming to size." },
];

const HOW = [
  { icon: Usb, title: "USB drive", body: "Bring your files on a USB stick." },
  { icon: Smartphone, title: "From your phone", body: "Print documents and photos straight from your phone — just ask at the counter." },
  { icon: Mail, title: "Paper originals", body: "Bring the original and we'll copy or scan it while you wait." },
];

export default function PrintPage() {
  return (
    <>
      <PageHero eyebrow={<><Printer className="h-3.5 w-3.5" /> Print · Copy · Scan</>} title="Printing done right, while you wait" image="/images/print-copy.webp">
        From a single boarding pass to a stack of reports — black &amp; white or colour, scanned, faxed, laminated or bound. Walk in; no appointment needed.
      </PageHero>

      <section className="container-x py-16 lg:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {SERVICES.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.05}>
              <SpotlightCard className="h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-blue/10 text-brand-blue"><s.icon className="h-5 w-5" /></span>
                <h2 className="h-display mt-4 text-lg text-brand-navy">{s.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand-ink py-16 text-white lg:py-24">
        <div aria-hidden className="grid-bg absolute inset-0 opacity-70" />
        <div className="container-x relative">
          <Reveal className="max-w-2xl">
            <span className="eyebrow-dark">Price list</span>
            <h2 className="h-display mt-4 text-3xl sm:text-5xl">Printing &amp; copying prices</h2>
            <p className="mt-3 text-white/70">Per page unless stated. Prices come straight from our counter and update here when they change.</p>
          </Reveal>
          <div className="mt-10">
            <PriceBoard departments={["printing"]} dark emptyNote={`Ask at the counter or call ${SITE.phone} for today's printing prices.`} />
          </div>
        </div>
      </section>

      <section className="container-x py-16 lg:py-24">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">How to print with us</span>
          <h2 className="h-display mt-4 text-3xl text-brand-navy sm:text-4xl">Bring it however it&rsquo;s easiest</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {HOW.map((h, i) => (
            <Reveal key={h.title} delay={i * 0.06}>
              <div className="flex h-full gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-orange text-white shadow-lg shadow-brand-orange/25"><h.icon className="h-5 w-5" /></span>
                <div>
                  <h3 className="font-bold text-brand-navy">{h.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{h.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 rounded-3xl bg-brand-blue/5 p-6 text-center text-slate-700 sm:p-8">
          Big job or a deadline? Call <a href={SITE.phoneHref} className="font-bold text-brand-blue">{SITE.phone}</a> and we&rsquo;ll have it ready —{" "}
          or <Link href="/contact/" className="font-bold text-brand-blue underline-offset-4 hover:underline">find us downtown</Link>.
        </Reveal>
      </section>
    </>
  );
}
