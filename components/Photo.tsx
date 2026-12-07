"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

/* ------------------------------------------------------------------ */
/* A photo that drifts against the scroll, inside a fixed frame.        */
/* ------------------------------------------------------------------ */
export function ParallaxPhoto({
  src, alt = "", className = "", strength = 60, imgClassName = "", priority = false,
}: { src: string; alt?: string; className?: string; strength?: number; imgClassName?: string; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-strength, strength]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        style={{ y, top: -strength, bottom: -strength, height: `calc(100% + ${strength * 2}px)` }}
        className={`absolute inset-x-0 w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A card that tilts towards the pointer, with a moving glare.          */
/* ------------------------------------------------------------------ */
export function TiltCard({ children, className = "", max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useTransform([gx, gy], ([x, y]) => `radial-gradient(500px circle at ${x}% ${y}%, rgba(255,255,255,.22), transparent 45%)`);
  return (
    <motion.div
      className={`group relative [transform-style:preserve-3d] ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * max * 2);
        rx.set(-(py - 0.5) * max * 2);
        gx.set(px * 100);
        gy.set(py * 100);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition duration-300 group-hover:opacity-100" style={{ background: glare }} />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* A number that counts up the first time it scrolls into view.         */
/* ------------------------------------------------------------------ */
export function CountUp({ to, suffix = "", className = "" }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setN(to);
    const c = animate(0, to, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {n.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* A photo grid; click a photo to see it large, arrows to move along.   */
/* ------------------------------------------------------------------ */
export interface GalleryPhoto {
  src: string;
  /** Larger version shown in the viewer; defaults to src. */
  full?: string;
  alt: string;
  caption?: string;
  /** Tailwind classes for the tile's place in the grid. */
  span?: string;
}

export function Gallery({ photos, className = "", tileClassName = "" }: { photos: GalleryPhoto[]; className?: string; tileClassName?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      <div className={className}>
        {photos.map((p, i) => (
          <motion.button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: (i % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className={`group relative overflow-hidden rounded-3xl bg-slate-200 text-left shadow-card outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/50 ${p.span ?? ""} ${tileClassName}`}
            aria-label={`View photo: ${p.alt}`}
          >
            <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-80 transition group-hover:opacity-100" />
            <span className="absolute right-3 top-3 grid h-9 w-9 scale-75 place-items-center rounded-full bg-white/90 text-brand-navy opacity-0 shadow transition group-hover:scale-100 group-hover:opacity-100">
              <ZoomIn className="h-4 w-4" />
            </span>
            {p.caption && (
              <span className="absolute inset-x-0 bottom-0 translate-y-1 p-4 text-sm font-semibold text-white transition group-hover:translate-y-0">{p.caption}</span>
            )}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={photos[open].alt}
            className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <AnimatePresence mode="wait">
              <motion.figure
                key={open}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="relative max-h-full max-w-5xl"
                onClick={(e) => e.stopPropagation()}
              >
                <img src={photos[open].full ?? photos[open].src} alt={photos[open].alt} className="max-h-[80vh] w-auto rounded-2xl object-contain shadow-2xl" />
                {photos[open].caption && <figcaption className="mt-3 text-center text-sm text-white/80">{photos[open].caption}</figcaption>}
              </motion.figure>
            </AnimatePresence>
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <X className="h-5 w-5" />
            </button>
            {photos.length > 1 && (
              <>
                <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Photos layered at different depths that follow the pointer.         */
/* ------------------------------------------------------------------ */
export interface StackPhoto {
  src: string;
  alt: string;
  /** Position and size of the layer, as Tailwind classes. */
  className: string;
  /** How far the layer moves with the pointer; bigger = closer. */
  depth: number;
  rotate?: number;
}

export function DepthStack({ photos, className = "", children }: { photos: StackPhoto[]; className?: string; children?: ReactNode }) {
  const reduce = useReducedMotion();
  const mx = useSpring(0, { stiffness: 70, damping: 18 });
  const my = useSpring(0, { stiffness: 70, damping: 18 });
  return (
    <div
      className={`relative ${className}`}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {photos.map((p, i) => (
        <Layer key={p.src} p={p} i={i} mx={mx} my={my} />
      ))}
      {children}
    </div>
  );
}

function Layer({ p, i, mx, my }: { p: StackPhoto; i: number; mx: ReturnType<typeof useSpring>; my: ReturnType<typeof useSpring> }) {
  const x = useTransform(mx, (v) => v * p.depth);
  const y = useTransform(my, (v) => v * p.depth);
  return (
    <motion.div className={`absolute ${p.className}`} style={{ x, y }}>
      <motion.div
        className="h-full w-full overflow-hidden rounded-[24px] border border-white/20 shadow-2xl shadow-black/40"
        style={{ rotate: p.rotate ?? 0 }}
        initial={{ opacity: 0, scale: 0.9, translateY: 30 }}
        animate={{ opacity: 1, scale: 1, translateY: 0 }}
        transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        <img src={p.src} alt={p.alt} className="h-full w-full object-cover" draggable={false} />
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* A strip of photos that scrolls sideways forever.                     */
/* ------------------------------------------------------------------ */
export function PhotoRibbon({ photos, reverse = false, className = "" }: { photos: { src: string; alt: string }[]; reverse?: boolean; className?: string }) {
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 gap-4 pr-4">
      {photos.map((p) => (
        <img key={p.src} src={p.src} alt={hidden ? "" : p.alt} loading="lazy" className="h-40 w-60 shrink-0 rounded-2xl object-cover sm:h-52 sm:w-80" />
      ))}
    </div>
  );
  return (
    <div className={`group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] ${className}`}>
      <div className={`flex w-max animate-marquee group-hover:[animation-play-state:paused] ${reverse ? "[animation-direction:reverse]" : ""}`} style={{ animationDuration: "60s" }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
