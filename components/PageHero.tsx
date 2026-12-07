import type { ReactNode } from "react";
import { Reveal } from "./Motion";

/**
 * The band that opens every inner page. With `photo`, a real photo fills the
 * band behind the text, drifting slowly; `aside` puts something on the right.
 */
export function PageHero({
  eyebrow,
  title,
  children,
  photo,
  photoPosition = "50% 50%",
  aside,
  tone = "navy",
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  photo?: string;
  photoPosition?: string;
  aside?: ReactNode;
  tone?: "navy" | "coffee";
}) {
  const base = tone === "coffee" ? "bg-[#1c0f06]" : "bg-brand-navy";
  const fade =
    tone === "coffee"
      ? "from-[#1c0f06] via-[#1c0f06]/85 to-[#1c0f06]/25"
      : "from-brand-navy via-brand-navy/85 to-brand-navy/25";
  return (
    <section className={`relative overflow-hidden text-white ${base}`}>
      {photo ? (
        <>
          <img aria-hidden src={photo} alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover" style={{ objectPosition: photoPosition }} />
          <div aria-hidden className={`absolute inset-0 bg-gradient-to-r ${fade}`} />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
        </>
      ) : (
        <>
          <div aria-hidden className="grid-bg absolute inset-0" />
          <div aria-hidden className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-blue/50 blur-[110px]" />
          <div aria-hidden className="absolute -bottom-32 right-10 h-72 w-72 rounded-full bg-brand-orange/25 blur-[110px]" />
        </>
      )}
      <div className={`container-x relative grid items-center gap-10 py-16 sm:py-24 ${aside ? "lg:grid-cols-[1.1fr,0.9fr]" : ""} ${photo && !aside ? "lg:py-32" : ""}`}>
        <div className="max-w-3xl">
          <Reveal><span className="eyebrow-dark">{eyebrow}</span></Reveal>
          <Reveal delay={0.05}><h1 className="h-display mt-5 text-4xl leading-[1.05] drop-shadow-sm sm:text-6xl">{title}</h1></Reveal>
          {children && <Reveal delay={0.1}><div className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{children}</div></Reveal>}
        </div>
        {aside && <Reveal delay={0.15}>{aside}</Reveal>}
      </div>
    </section>
  );
}
