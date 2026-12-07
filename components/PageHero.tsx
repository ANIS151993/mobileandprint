import type { ReactNode } from "react";
import { Reveal } from "./Motion";

/** The dark band that opens every inner page. */
export function PageHero({
  eyebrow,
  title,
  children,
  image,
  aside,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  image?: string;
  aside?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      <div aria-hidden className="grid-bg absolute inset-0" />
      <div aria-hidden className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-blue/50 blur-[110px]" />
      <div aria-hidden className="absolute -bottom-32 right-10 h-72 w-72 rounded-full bg-brand-orange/25 blur-[110px]" />
      <div className={`container-x relative grid items-center gap-10 py-14 sm:py-20 ${image || aside ? "lg:grid-cols-[1.2fr,0.8fr]" : ""}`}>
        <div className="max-w-3xl">
          <Reveal><span className="eyebrow-dark">{eyebrow}</span></Reveal>
          <Reveal delay={0.05}><h1 className="h-display mt-5 text-4xl leading-[1.05] sm:text-6xl">{title}</h1></Reveal>
          {children && <Reveal delay={0.1}><div className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{children}</div></Reveal>}
        </div>
        {image && (
          <Reveal delay={0.15} className="hidden lg:block">
            <img src={image} alt="" className="mx-auto max-h-[22rem] w-auto rotate-3 rounded-[26px] border border-white/15 shadow-2xl shadow-black/40 transition duration-500 hover:rotate-0" />
          </Reveal>
        )}
        {aside && !image && <Reveal delay={0.15}>{aside}</Reveal>}
      </div>
    </section>
  );
}
